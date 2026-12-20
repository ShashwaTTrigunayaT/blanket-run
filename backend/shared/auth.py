import base64
import json
import os
from decimal import Decimal

import boto3
from botocore.exceptions import ClientError


class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return int(obj) if obj % 1 == 0 else float(obj)
        return super().default(obj)


CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,X-User-Name,X-User-Role,X-Access-Code,X-Client-Token,X-Shelter-Token,Authorization",
    "Content-Type": "application/json",
}

ROLE_PERMISSIONS = {
    "coordinator": {
        "approve_draft",
        "manage_stock",
        "manage_needs",
        "replan",
        "approve_report",
        "reset_demo",
        "claim_pickup",
        "submit_report",
        "view_tonight",
    },
    "volunteer": {
        "claim_pickup",
        "submit_report",
        "view_tonight",
    },
    "shelter": {
        "view_tonight",
    },
}


def json_response(status_code: int, body: dict) -> dict:
    return {
        "statusCode": status_code,
        "headers": CORS_HEADERS,
        "body": json.dumps(body, cls=DecimalEncoder),
    }


def error_response(status_code: int, error: str, message: str, **extra) -> dict:
    payload = {"error": error, "message": message, **extra}
    return json_response(status_code, payload)


def get_header(event: dict, name: str, default: str = "") -> str:
    headers = event.get("headers") or {}
    target = name.lower()
    for k, v in headers.items():
        if k.lower() == target and v is not None:
            return str(v).strip()
    return default


def get_bearer_token(event: dict, qs: dict | None = None) -> str:
    auth = get_header(event, "Authorization")
    if auth.lower().startswith("bearer "):
        return auth[7:].strip()
    if qs and qs.get("token"):
        return str(qs["token"]).strip()
    return ""


def decode_jwt_payload(token: str) -> dict:
    try:
        parts = token.split(".")
        if len(parts) < 2:
            return {}
        payload_b64 = parts[1]
        padding = "=" * (-len(payload_b64) % 4)
        raw = base64.urlsafe_b64decode(payload_b64 + padding)
        data = json.loads(raw.decode("utf-8"))
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def _avp_authorize(token: str, action: str, resource_id: str) -> tuple[bool, str]:
    """Evaluate authorization via Amazon Verified Permissions (Cedar) using a Cognito access token."""
    store_id = os.environ.get("VERIFIED_PERMISSIONS_POLICY_STORE_ID", "").strip()
    if not store_id:
        return False, "NO_STORE"
    try:
        avp = boto3.client("verifiedpermissions")
        resp = avp.is_authorized_with_token(
            policyStoreId=store_id,
            accessToken=token,
            action={"actionType": "BlanketRun::Action", "actionId": action},
            resource={"entityType": "BlanketRun::Resource", "entityId": resource_id},
        )
        if resp.get("decision") == "ALLOW":
            return True, "ALLOW"
        return False, "DENY"
    except ClientError as exc:
        code = exc.response.get("Error", {}).get("Code", "")
        if code in {"ValidationException", "AccessDeniedException"}:
            return False, "INVALID_TOKEN"
        return False, "DENY"


def is_coordinator_authorized(event: dict, body: dict | None = None) -> bool:
    token = get_bearer_token(event, body if isinstance(body, dict) else None)
    if token:
        if os.environ.get("VERIFIED_PERMISSIONS_POLICY_STORE_ID"):
            allowed, status = _avp_authorize(token, "approve_draft", "default")
            if status != "NO_STORE":
                return allowed
        claims = decode_jwt_payload(token)
        groups = claims.get("cognito:groups") or []
        if "coordinator" in groups:
            return True

    expected = os.environ.get("COORDINATOR_ACCESS_CODE", "blanket2026")
    code = get_header(event, "X-Access-Code") or (body or {}).get("accessCode", "")
    return bool(expected) and code == expected


def get_actor_role(event: dict, body: dict | None = None, qs: dict | None = None) -> str:
    token = get_bearer_token(event, qs)
    if token:
        claims = decode_jwt_payload(token)
        groups = claims.get("cognito:groups") or []
        for role in ("coordinator", "volunteer", "shelter"):
            if role in groups:
                return role
    role = (get_header(event, "X-User-Role") or (qs or {}).get("role") or (body or {}).get("role") or "volunteer").lower()
    return role if role in ROLE_PERMISSIONS else "volunteer"


def authorize_action(event: dict, action: str, resource_id: str = "default", body: dict | None = None) -> dict | None:
    """Enforce Cedar/Cognito or fallback RBAC for an action. Returns an error response dict or None if allowed."""
    token = get_bearer_token(event)
    if token and os.environ.get("VERIFIED_PERMISSIONS_POLICY_STORE_ID"):
        allowed, status = _avp_authorize(token, action, resource_id)
        if status == "INVALID_TOKEN":
            return error_response(401, "UNAUTHORIZED", "Invalid or expired bearer token")
        if not allowed:
            return error_response(403, "FORBIDDEN", f"Role is not permitted to perform {action}")
        return None

    role = get_actor_role(event, body=body)
    if role == "coordinator":
        if not is_coordinator_authorized(event, body):
            return error_response(401, "UNAUTHORIZED", "Valid coordinator credentials required")
        return None

    allowed_actions = ROLE_PERMISSIONS.get(role, set())
    if action not in allowed_actions:
        return error_response(403, "FORBIDDEN", f"Role '{role}' is not permitted to perform {action}")
    return None


def require_coordinator(event: dict, body: dict | None = None) -> dict | None:
    return authorize_action(event, "approve_draft", body=body)
