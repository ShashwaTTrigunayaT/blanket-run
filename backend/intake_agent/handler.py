import json
import os
import time
import uuid
import boto3
import requests
from botocore.exceptions import ClientError
from shared.auth import error_response, json_response, require_coordinator
from shared.db import now_iso, table

SYSTEM_PROMPT = """You are the Blanket Run Intake Assistant for student winter-relief drives in India.
Convert an incoming Hindi, Hinglish, English, or voice-transcribed message into one or more pending drafts for a human coordinator.

STRICT BOUNDARIES:
- NEVER guess or invent a site, item type, or quantity.
- If any required field is missing, vague ("kuch", "thoda", "some"), leave it null and list it in missingFields.
- Return ONLY valid JSON (either a single object or a JSON array of objects if multi-item).

RULES:
- intent: "need" | "stock_offer" | "spot_report" | "pickup_update" | "unclear". If site, itemType, and qty are all missing/vague (e.g. "Kuch help chahiye"), set intent to "unclear".
- siteId / siteName: Match ONLY against KNOWN SITES (handle Hindi/Hinglish/partial names: "station"/"raipur junction"/"platform 1" -> site_raipur_jn; "vivekanand"/"ashram" -> site_vivekanand_ashram; "saraswatinagar"/"rear railway gate" -> site_saraswatinagar_spot; "mekahara"/"ambedkar"/"hospital gate" -> site_mekahara_gate; "nit gate"/"main gate"/"ge road nit" -> site_nit_main_gate; "hostel"/"h-block"/"cycle stand" -> site_nit_hostel). If the message names a place that is not registered, set siteId to null, copy the place name as written into siteName, set intent to "spot_report", and do NOT list "siteId" in missingFields. If no place is named at all, set both to null and include "siteId" in missingFields.
- itemType: "blanket" | "jacket" | "food" | null (kambal/कंबल -> "blanket"; jacket/sweater -> "jacket"; khana/खाना/poha/khichdi/food packets -> "food").
- targetGroup: "animals" if dogs/puppies/kutta/kutton/street animals are mentioned; else "people".
- qty: positive integer or null. If a range like "15-25" is given, pick the upper bound (25) and note "Range given; confirm exact count" in confidenceNote.
- change: "replace" ONLY when intent=="need" and revising total ("total ab X", "20 nahi ab 15"); "add" for incremental; null for pickup_update/unclear.
- urgency: 1 (tomorrow/"kal subah tak"/not urgent), 3 (tonight/"aaj raat"/urgent/jaldi/kaamp rahe/shivering), 2 (default), or null for pickup_update.
- expiresInHours: integer or null (for perishable food stock_offer).

JSON SCHEMA:
{
  "intent": "need | stock_offer | spot_report | pickup_update | unclear",
  "siteId": "string | null",
  "siteName": "string | null",
  "itemType": "blanket | jacket | food | null",
  "targetGroup": "people | animals",
  "qty": "integer | null",
  "change": "add | replace | null",
  "urgency": 1 | 2 | 3 | null,
  "expiresInHours": "integer | null",
  "missingFields": ["string"],
  "confidenceNote": "string | null"
}"""


def lookup_sites() -> list[dict]:
    return table("SITES_TABLE").scan().get("Items", [])


def _extract_json(text: str) -> list[dict]:
    s = text.strip()
    if s.startswith("```"):
        s = s.split("\n", 1)[-1]
        if s.endswith("```"):
            s = s[:-3]
        s = s.strip()
    parsed = json.loads(s)
    return parsed if isinstance(parsed, list) else [parsed]


def parse_message(raw_text: str, sites: list[dict] | None = None) -> tuple[list[dict], str]:
    """Parse message using Bedrock Converse, falling back to Gemini if Bedrock is unauthorized."""
    sites = sites if sites is not None else lookup_sites()
    sites_ctx = "\n".join(f"- {s['siteId']} | {s['name']} ({s.get('type','')}, {s.get('landmark','')})" for s in sites)
    user_prompt = f"KNOWN SITES:\n{sites_ctx}\n\nMESSAGE:\n{raw_text}"

    model_id = os.environ.get("BEDROCK_MODEL_ID", "amazon.nova-lite-v1:0")
    try:
        br = boto3.client("bedrock-runtime")
        resp = br.converse(
            modelId=model_id,
            system=[{"text": SYSTEM_PROMPT}],
            messages=[{"role": "user", "content": [{"text": user_prompt}]}],
            inferenceConfig={"maxTokens": 512, "temperature": 0.0},
        )
        out_text = resp["output"]["message"]["content"][0]["text"]
        return _extract_json(out_text), f"bedrock:{model_id}"
    except ClientError as e:
        code = e.response["Error"]["Code"]
        if code not in ("AccessDeniedException", "ValidationException"):
            raise

    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not gemini_key:
        raise RuntimeError("Bedrock unavailable and GEMINI_API_KEY not set")

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key={gemini_key}"
    payload = {
        "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {"temperature": 0.0, "responseMimeType": "application/json"},
    }
    r = requests.post(url, json=payload, timeout=25)
    r.raise_for_status()
    out_text = r.json()["candidates"][0]["content"]["parts"][0]["text"]
    return _extract_json(out_text), "gemini:gemini-flash-lite-latest"


def _save_drafts(raw_text: str, parsed_list: list[dict], source_type: str = "message", transcript: str | None = None, s3_key: str | None = None) -> list[dict]:
    ts = now_iso()
    tbl = table("DRAFTS_TABLE")
    saved = []
    for p in parsed_list:
        did = f"dr_{uuid.uuid4().hex[:10]}"
        item = {
            "draftId": did,
            "sourceType": source_type,
            "rawText": raw_text,
            "transcript": transcript,
            "mediaS3Key": s3_key,
            "parsed": p,
            "status": "pending",
            "reviewedBy": None,
            "createdAt": ts,
            "updatedAt": ts,
        }
        tbl.put_item(Item=item)
        saved.append(item)
    return saved


def _transcribe_audio(s3_key: str) -> str:
    bucket = os.environ["VOICE_BUCKET"]
    job_name = f"br_{uuid.uuid4().hex[:12]}"
    tc = boto3.client("transcribe")
    tc.start_transcription_job(
        TranscriptionJobName=job_name,
        LanguageCode=os.environ.get("TRANSCRIBE_LANGUAGE_CODE", "hi-IN"),
        Media={"MediaFileUri": f"s3://{bucket}/{s3_key}"},
    )
    for _ in range(25):
        job = tc.get_transcription_job(TranscriptionJobName=job_name)["TranscriptionJob"]
        st = job["TranscriptionJobStatus"]
        if st == "COMPLETED":
            uri = job["Transcript"]["TranscriptFileUri"]
            tjson = requests.get(uri, timeout=10).json()
            return tjson["results"]["transcripts"][0]["transcript"]
        if st == "FAILED":
            raise RuntimeError(job.get("FailureReason", "Transcribe failed"))
        time.sleep(1)
    raise TimeoutError("Transcription timed out")


def lambda_handler(event: dict, context=None) -> dict:
    rc = event.get("requestContext") or {}
    http = rc.get("http") or {}
    path = (http.get("path") or event.get("path") or "/").rstrip("/")
    body = json.loads(event.get("body") or "{}")

    if err := require_coordinator(event, body):
        return err

    if path == "/inbox/voice":
        s3_key = (body.get("s3Key") or "").strip()
        if not s3_key:
            return error_response(400, "VALIDATION_ERROR", "s3Key is required")
        transcript = _transcribe_audio(s3_key)
        parsed_list, provider = parse_message(transcript)
        drafts = _save_drafts(transcript, parsed_list, source_type="voice", transcript=transcript, s3_key=s3_key)
        return json_response(201, {"draft": drafts[0], "drafts": drafts, "provider": provider})

    raw_text = (body.get("rawText") or "").strip()
    if not raw_text:
        return error_response(422, "VALIDATION_ERROR", "rawText is required")

    parsed_list, provider = parse_message(raw_text)
    drafts = _save_drafts(raw_text, parsed_list, source_type="message")
    return json_response(201, {"draft": drafts[0], "drafts": drafts, "provider": provider})
