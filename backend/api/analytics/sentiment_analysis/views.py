"""
Sentiment/Semantic analytics API views.

This module provides endpoints used by the frontend "Semantic Analytics" page.
It computes simple sentiment metrics over recent conversation messages for the
current clinic staff user.

High-level flow
---------------
1) Authorize the request (clinic staff) and resolve the clinic id.
2) Fetch recent messages (optionally filtered by sender, limited by max_messages).
3) Run a HuggingFace sentiment pipeline over message text.
4) Aggregate results into:
   - label distribution (positive/neutral/negative)
   - daily average sentiment trend (sentiment_over_time)
   - average sentiment grouped by conversation status (sentiment_by_status)
   - top-N most negative/positive conversations by average sentiment

Notes / Caveats
---------------
- The HuggingFace pipeline is cached in-process to avoid reloading the model per request.
- Sentiment scoring uses a coarse mapping: positive=+1, neutral=0, negative=-1.
- CPU inference is forced (device=-1). This may be slow at higher volumes.
- `sentiment_over_time` is computed per day from message-level scores.
- `sentiment_by_status` is computed from per-conversation averages (each conversation counts once).

Query Parameters
----------------
- days: int, default 14
- sender: one of {customer, staff, ai, system, all}, default customer
- max_messages: int, default 1000

Responses
---------
On success: HTTP 200 with a JSON payload containing a `meta` object and the
computed aggregates. On validation error: HTTP 400 with an {"error": "..."}.

See Also
--------
backend/api/analytics/sentiment_analysis/urls.py
"""

from __future__ import annotations

from collections import defaultdict
from datetime import timedelta
from typing import Any, Dict, Optional, Tuple

from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from transformers import pipeline

from api.conversations.models import Message
from api.conversations.views.queries import require_clinic_staff

_SENTIMENT_MODEL = "cardiffnlp/twitter-roberta-base-sentiment-latest"

_nlp = None

def _is_platform_admin(request) -> bool:
    """
    Platform admin check based on session values set at login/session_check.

    Your seed data includes an 'admin' role, and the Lunax Digital staff record has:
    - clinic_id = NULL
    - role_name should resolve to 'admin' at login
    """
    role = (request.session.get("role_name") or "").strip().lower()
    staff_name = (request.session.get("staff_name") or "").strip().lower()
    staff_email = (request.session.get("staff_email") or "").strip().lower()

    if role == "admin":
        return True

    if staff_name == "lunax digital":
        return True
    if staff_email in {"lunaxdigital", "lunaxdigital@lunaxdigital.com"}:
        return True

    return False


def _resolve_sentiment_clinic_scope(request):
    """
    Returns: (clinic_id_or_none, err_response_or_none, scope_string)

    - Non-admin: must have session clinic_id, scope='clinic'
    - Admin: if ?clinic_id=... provided => scope='clinic', else scope='all'
    """
    import uuid

    requested_clinic_id = (request.query_params.get("clinic_id") or "").strip()

    if _is_platform_admin(request):
        if not request.session.get("staff_id"):
            return None, Response({"error": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED), "all"

        if requested_clinic_id:
            try:
                uuid.UUID(requested_clinic_id)
            except Exception:
                return (
                    None,
                    Response({"error": "`clinic_id` must be a valid UUID."}, status=status.HTTP_400_BAD_REQUEST),
                    "clinic",
                )
            return requested_clinic_id, None, "clinic"

        return None, None, "all"

    if requested_clinic_id:
        return (
            None,
            Response({"error": "Only platform admins may filter by `clinic_id`."}, status=status.HTTP_403_FORBIDDEN),
            "clinic",
        )

    _, clinic_id, err = require_clinic_staff(request)
    if err:
        return None, err, "clinic"
    return str(clinic_id), None, "clinic"

def get_pipeline():
    """
    Lazily construct and cache the HuggingFace sentiment-analysis pipeline.

    The pipeline is created on first use and reused for subsequent requests.

    Returns
    -------
    transformers.pipelines.Pipeline
        A sentiment-analysis pipeline using `_SENTIMENT_MODEL`.
    """
    global _nlp
    if _nlp is None:
        _nlp = pipeline(
            "sentiment-analysis",
            model=_SENTIMENT_MODEL,
            tokenizer=_SENTIMENT_MODEL,
            device=-1, 
        )
    return _nlp


def normalize_label(label: str) -> str:
    """
    Normalize a model output label into one of: positive | neutral | negative.

    Parameters
    ----------
    label : str
        Raw label returned from the model.

    Returns
    -------
    str
        One of {"positive", "neutral", "negative"}. Unknown labels default to "neutral".
    """
    l = (label or "").strip().lower()
    if l in {"positive", "neutral", "negative"}:
        return l
    return "neutral"


def label_to_value(label: str) -> float:
    """
    Map a normalized sentiment label to a numeric score.

    Parameters
    ----------
    label : str
        Normalized label ("positive", "neutral", "negative").

    Returns
    -------
    float
        +1.0 for positive, 0.0 for neutral, -1.0 for negative.
    """
    if label == "positive":
        return 1.0
    if label == "negative":
        return -1.0
    return 0.0


def _compute_sentiment_payload(request):
    """
    Compute the sentiment analytics payload for the current clinic staff user.

    This function is used by both:
    - GET /sentiment/ (read current analytics)
    - POST /sentiment/refresh/ (force recompute; same computation path)

    Parameters
    ----------
    request : rest_framework.request.Request
        DRF request object.

    Returns
    -------
    rest_framework.response.Response
        JSON payload with `meta`, aggregates, and top conversations; or an error response.
    """
    clinic_id, err, scope = _resolve_sentiment_clinic_scope(request)
    if err:
        return err

    try:
        days = int(request.query_params.get("days", "14"))
    except ValueError:
        return Response({"error": "`days` must be an integer."}, status=status.HTTP_400_BAD_REQUEST)

    sender = (request.query_params.get("sender", "customer") or "customer").strip().lower()
    if sender not in {"customer", "staff", "ai", "system", "all"}:
        return Response(
            {"error": "`sender` must be one of customer|staff|ai|system|all."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        max_messages = int(request.query_params.get("max_messages", "1000"))
    except ValueError:
        return Response({"error": "`max_messages` must be an integer."}, status=status.HTTP_400_BAD_REQUEST)

    since = timezone.now() - timedelta(days=days)

    qs = Message.objects.select_related("conversation", "conversation__customer").filter(message_timestamp__gte=since)
    if clinic_id is not None:
        qs = qs.filter(conversation__clinic_id=clinic_id)
    qs = qs.order_by("message_timestamp")

    if sender != "all":
        qs = qs.filter(sender=sender)

    msgs = list(qs[:max_messages])

    base_payload = {
        "meta": {
            "days": days,
            "sender": sender,
            "max_messages": max_messages,
            "model": _SENTIMENT_MODEL,
            "conversation_count": 0,
            "scope": scope,
            "clinic_id": clinic_id,
            "is_admin": _is_platform_admin(request),
        },
        "computed_at": timezone.now().isoformat(),
        "distribution": {"positive": 0, "neutral": 0, "negative": 0},
        "sentiment_over_time": [],
        "sentiment_by_status": [],
        "most_negative": [],
        "most_positive": [],
    }

    if not msgs:
        return Response(base_payload, status=status.HTTP_200_OK)

    nlp = get_pipeline()

    texts = [m.message_text or "" for m in msgs]
    results = nlp(texts, batch_size=32, truncation=True)

    distribution = {"positive": 0, "neutral": 0, "negative": 0}
    by_day_sum = defaultdict(float)
    by_day_count = defaultdict(int)

    conv_sum = defaultdict(float)
    conv_count = defaultdict(int)
    conv_meta = {}

    for m, r in zip(msgs, results):
        label = normalize_label(r.get("label"))
        val = label_to_value(label)

        distribution[label] += 1

        day = m.message_timestamp.date().isoformat()
        by_day_sum[day] += val
        by_day_count[day] += 1

        conv = m.conversation
        conv_id = str(conv.conversation_id)
        conv_sum[conv_id] += val
        conv_count[conv_id] += 1

        if conv_id not in conv_meta:
            conv_meta[conv_id] = {
                "conversation_id": conv_id,
                "customer_name": getattr(conv.customer, "customer_name", None),
                "status": str(conv.status),
                "last_message_datetime": conv.last_message_datetime.isoformat() if conv.last_message_datetime else None,
                "clinic_id": str(getattr(conv, "clinic_id", None)) if getattr(conv, "clinic_id", None) is not None else None,
            }

    sentiment_over_time = [
        {"day": day, "avg_sentiment": (by_day_sum[day] / by_day_count[day])}
        for day in sorted(by_day_sum.keys())
        if by_day_count[day] > 0
    ]

    status_sum = defaultdict(float)
    status_count = defaultdict(int)

    conv_rows = []
    for conv_id, total in conv_sum.items():
        avg = total / max(1, conv_count[conv_id])
        meta = conv_meta[conv_id]
        status_sum[meta["status"]] += avg
        status_count[meta["status"]] += 1
        conv_rows.append({**meta, "avg_sentiment": avg, "message_count": conv_count[conv_id]})

    conversation_count = len(conv_rows)

    sentiment_by_status = [
        {
            "status": st,
            "avg_sentiment": (status_sum[st] / status_count[st]),
            "conversation_count": status_count[st],
        }
        for st in sorted(status_sum.keys())
        if status_count[st] > 0
    ]

    most_negative = sorted(conv_rows, key=lambda x: x["avg_sentiment"])[:5]
    most_positive = sorted(conv_rows, key=lambda x: x["avg_sentiment"], reverse=True)[:5]

    return Response(
        {
            **base_payload,
            "meta": {
                **base_payload["meta"],
                "conversation_count": conversation_count,
            },
            "distribution": distribution,
            "sentiment_over_time": sentiment_over_time,
            "sentiment_by_status": sentiment_by_status,
            "most_negative": most_negative,
            "most_positive": most_positive,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
def sentiment_analytics(request):
    """
    Retrieve sentiment analytics for the current clinic.

    This endpoint computes (or reads, depending on implementation) sentiment analytics
    for messages in the last `days` window, optionally filtered by sender.

    Query parameters are documented in `_compute_sentiment_payload`.

    Parameters
    ----------
    request : rest_framework.request.Request

    Returns
    -------
    rest_framework.response.Response
        JSON analytics payload.
    """
    return _compute_sentiment_payload(request)


@api_view(["POST"])
def refresh_sentiment_analytics(request):
    """
    Refresh/recompute sentiment analytics for the current clinic.

    In this implementation, refresh uses the same computation path as GET, but
    is separated as a POST endpoint so the frontend can explicitly request a
    recomputation.

    Parameters
    ----------
    request : rest_framework.request.Request

    Returns
    -------
    rest_framework.response.Response
        JSON analytics payload.
    """
    return _compute_sentiment_payload(request)