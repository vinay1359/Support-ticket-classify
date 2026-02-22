import json
import logging
from urllib import request as urlrequest
from urllib.error import URLError, HTTPError
from django.conf import settings

logger = logging.getLogger(__name__)

CLASSIFY_PROMPT = """You are a support ticket classifier. Given a ticket description, determine the most appropriate category and priority.

Categories:
- billing: Payment issues, invoices, charges, subscription questions, refunds
- technical: Software bugs, errors, crashes, performance issues, integration problems
- account: Login problems, password resets, profile changes, access and permissions
- general: General inquiries, feature requests, how-to questions, anything else

Priority levels:
- low: Minor inconvenience, cosmetic issue, non-urgent question, workaround exists
- medium: Normal issue affecting workflow but not blocking, moderate impact
- high: Significant business impact, many users affected, no easy workaround
- critical: System down, complete blocking issue, data loss risk, urgent security concern

Ticket description:
{description}

Respond ONLY with valid JSON in this exact format, no other text:
{{"category": "<category>", "priority": "<priority>"}}"""


def classify_ticket(description: str) -> dict:
    try:
        provider = settings.LLM_PROVIDER.lower()
        api_key = settings.LLM_API_KEY

        if not api_key:
            return {"suggested_category": None, "suggested_priority": None}

        if provider == "gemini":
            return _classify_gemini(description, api_key)

        return {"suggested_category": None, "suggested_priority": None}

    except Exception as exc:
        logger.warning("LLM classification failed: %s", exc)
        return {"suggested_category": None, "suggested_priority": None}


def _classify_gemini(description: str, api_key: str) -> dict:
    prompt = CLASSIFY_PROMPT.format(description=description)

    endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"

    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0,
            "responseMimeType": "application/json",
        },
    }

    req = urlrequest.Request(
        endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    try:
        with urlrequest.urlopen(req, timeout=10) as response:
            body = json.loads(response.read().decode("utf-8"))
    except (HTTPError, URLError, TimeoutError, json.JSONDecodeError) as exc:
        error_details = ""
        if isinstance(exc, HTTPError):
            try:
                error_details = f": {exc.read().decode('utf-8')}"
            except Exception:
                pass
        logger.warning("Gemini API request failed: %s%s", exc, error_details)
        return {"suggested_category": None, "suggested_priority": None}

    raw = _extract_gemini_text(body)
    if not raw:
        return {"suggested_category": None, "suggested_priority": None}

    raw = _strip_code_fences(raw)

    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        return {"suggested_category": None, "suggested_priority": None}

    category = str(parsed.get("category", "")).lower().strip()
    priority = str(parsed.get("priority", "")).lower().strip()

    valid_categories = ["billing", "technical", "account", "general"]
    valid_priorities = ["low", "medium", "high", "critical"]

    if category not in valid_categories or priority not in valid_priorities:
        return {"suggested_category": None, "suggested_priority": None}

    return {"suggested_category": category, "suggested_priority": priority}


def _extract_gemini_text(payload: dict) -> str:
    try:
        return payload["candidates"][0]["content"]["parts"][0]["text"].strip()
    except (KeyError, IndexError, TypeError, AttributeError):
        return ""


def _strip_code_fences(raw: str) -> str:
    text = raw.strip()
    if text.startswith("```"):
        lines = text.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        return "\n".join(lines).strip()
    return text
