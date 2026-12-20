import base64
import json
import os
import sys
from pathlib import Path
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "backend"))

from shared.auth import authorize_action, decode_jwt_payload, get_actor_role, is_coordinator_authorized  # noqa: E402


def _make_jwt(payload: dict) -> str:
    header = base64.urlsafe_b64encode(json.dumps({"alg": "RS256"}).encode()).decode().rstrip("=")
    body = base64.urlsafe_b64encode(json.dumps(payload).encode()).decode().rstrip("=")
    return f"{header}.{body}.sig"


def test_volunteer_cannot_approve_draft_or_replan():
    event = {"headers": {"X-User-Role": "volunteer", "X-User-Name": "Asha"}}
    err_draft = authorize_action(event, "approve_draft")
    err_replan = authorize_action(event, "replan")
    assert err_draft is not None and err_draft["statusCode"] == 403
    assert err_replan is not None and err_replan["statusCode"] == 403
    assert authorize_action(event, "claim_pickup") is None
    assert authorize_action(event, "submit_report") is None


def test_shelter_is_read_only():
    event = {"headers": {"X-User-Role": "shelter", "X-User-Name": "Raipur Shelter"}}
    assert authorize_action(event, "view_tonight") is None
    err_claim = authorize_action(event, "claim_pickup")
    err_report = authorize_action(event, "submit_report")
    assert err_claim is not None and err_claim["statusCode"] == 403
    assert err_report is not None and err_report["statusCode"] == 403


def test_coordinator_access_code_and_jwt_group():
    event_code = {"headers": {"X-User-Role": "coordinator", "X-Access-Code": "blanket2026"}}
    assert authorize_action(event_code, "approve_draft") is None

    token = _make_jwt({"sub": "u1", "cognito:groups": ["coordinator"]})
    event_jwt = {"headers": {"Authorization": f"Bearer {token}"}}
    assert decode_jwt_payload(token)["sub"] == "u1"
    assert get_actor_role(event_jwt) == "coordinator"
    assert is_coordinator_authorized(event_jwt) is True


def test_verified_permissions_allow_and_deny():
    token = _make_jwt({"sub": "u2", "cognito:groups": ["volunteer"]})
    event = {"headers": {"Authorization": f"Bearer {token}"}}

    mock_avp = MagicMock()
    mock_avp.is_authorized_with_token.return_value = {"decision": "DENY"}
    with patch.dict(os.environ, {"VERIFIED_PERMISSIONS_POLICY_STORE_ID": "ps_123"}):
        with patch("shared.auth.boto3.client", return_value=mock_avp):
            res = authorize_action(event, "approve_draft")
            assert res is not None and res["statusCode"] == 403

    mock_avp.is_authorized_with_token.return_value = {"decision": "ALLOW"}
    with patch.dict(os.environ, {"VERIFIED_PERMISSIONS_POLICY_STORE_ID": "ps_123"}):
        with patch("shared.auth.boto3.client", return_value=mock_avp):
            assert authorize_action(event, "claim_pickup") is None
