from __future__ import annotations

from collections import defaultdict
from datetime import timedelta

from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from transformers import pipeline

from api.conversations.models import Message
from api.conversations.views.queries import require_clinic_staff

_SENTIMENT_MODEL = "cardiffnlp/twitter-roberta-base-sentiment-latest"

_nlp = None


def get_pipeline():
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
    l = (label or "").strip().lower()
    if l in {"positive", "neutral", "negative"}:
        return l
    return "neutral"


def label_to_value(label: str) -> float:
    if label == "positive":
        return 1.0
    if label == "negative":
        return -1.0
    return 0.0


def _compute_sentiment_payload(request):
    _, clinic_id, err = require_clinic_staff(request)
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

    qs = (
        Message.objects.select_related("conversation", "conversation__customer")
        .filter(conversation__clinic_id=clinic_id, message_timestamp__gte=since)
        .order_by("message_timestamp")
    )
    if sender != "all":
        qs = qs.filter(sender=sender)

    msgs = list(qs[:max_messages])

    base_payload = {
        "meta": {"days": days, "sender": sender, "max_messages": max_messages, "model": _SENTIMENT_MODEL, "conversation_count": 0},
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
    return _compute_sentiment_payload(request)


@api_view(["POST"])
def refresh_sentiment_analytics(request):
    return _compute_sentiment_payload(request)