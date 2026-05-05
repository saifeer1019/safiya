import hmac
import json
import os
from datetime import timedelta

from django.db.models import Q
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import ChatMessage, ChatSession, Lead
from .serializers import ChatMessageSerializer, ChatSessionSerializer

DEFAULT_REALTOR = {
    "key": "safiyya-khan",
    "name": "Safiyya Khan",
    "email": "safiyya@premierrealestate.com",
    "phone": "(555) 123-4567",
}

DEFAULT_GREETING = (
    "Hi, I am Safiyya Khan. Thanks for reaching out. "
    "I’m here to help with your property questions, and you can reply here anytime."
)
DEFAULT_WAITING_REPLY = (
    "The realtor will reply as soon as possible. Please wait a little while and we will get back to you here."
)


def build_greeting(*, realtor_name: str, listing_address: str, conversation_kind: str):
    if conversation_kind == "listing_specific" and listing_address:
        return (
            f"Hi, I am {realtor_name}. Thanks for your interest in {listing_address}. "
            "I’m here to help with any questions you have about this property."
        )
    return DEFAULT_GREETING


def is_internal_request(request):
    expected_secret = os.getenv("ADMIN_SECRET", "")
    provided_secret = request.headers.get("X-Internal-Auth", "")
    return bool(expected_secret) and bool(provided_secret) and hmac.compare_digest(expected_secret, provided_secret)


def upsert_lead_for_session(*, name: str, email: str, phone: str, listing_address: str, inquiry_intent: str, first_message: str):
    lead = None
    if email:
        lead = Lead.objects.filter(email__iexact=email).order_by("-updated_at", "-created_at").first()
    if not lead and phone:
        lead = Lead.objects.filter(phone=phone).order_by("-updated_at", "-created_at").first()

    note_lines = [f"Inquiry intent: {inquiry_intent}"]
    if first_message:
        note_lines.append(f"Latest inquiry: {first_message}")
    notes = "\n".join(note_lines)

    if lead:
        lead.name = name or lead.name
        lead.email = email or lead.email
        lead.phone = phone or lead.phone
        lead.property_interest = listing_address or lead.property_interest
        lead.source = lead.source or "chat_inquiry"
        lead.notes = "\n".join([lead.notes, notes]).strip()
        lead.last_contact = timezone.now()
        lead.save()
        return lead

    return Lead.objects.create(
        name=name,
        email=email,
        phone=phone,
        status="Warm",
        property_interest=listing_address,
        budget="",
        source="chat_inquiry",
        notes=notes,
        last_contact=timezone.now(),
        next_follow_up=timezone.now() + timedelta(days=2),
    )


def serialize_session(session: ChatSession):
    data = ChatSessionSerializer(session).data
    last_msg = session.messages.order_by("-created_at").first()
    data["last_message"] = ChatMessageSerializer(last_msg).data if last_msg else None
    data["message_count"] = session.messages.count()
    data["needs_reply"] = bool(
        session.last_user_message_at
        and (not session.last_agent_message_at or session.last_user_message_at > session.last_agent_message_at)
    )
    data["follow_up_due"] = bool(
        session.next_follow_up_at and session.next_follow_up_at <= timezone.now()
    )
    if session.status == "qualified":
        data["inbox_state"] = "qualified"
    elif session.status == "archived":
        data["inbox_state"] = "archived"
    elif data["follow_up_due"]:
        data["inbox_state"] = "follow_up_due"
    elif data["needs_reply"]:
        data["inbox_state"] = "awaiting_reply"
    elif session.unread_for_agent > 0:
        data["inbox_state"] = "new"
    else:
        data["inbox_state"] = "active"
    return data


def serialize_customer_session(session: ChatSession):
    data = serialize_session(session)
    return {
        "id": data["id"],
        "listing_id": data["listing_id"],
        "listing_address": data["listing_address"],
        "listing_price": data["listing_price"],
        "conversation_kind": data["conversation_kind"],
        "customer_account_id": data["customer_account_id"],
        "realtor_key": data["realtor_key"],
        "realtor_name": data["realtor_name"],
        "user_name": data["user_name"],
        "inquiry_intent": data["inquiry_intent"],
        "preferred_contact_method": data["preferred_contact_method"],
        "status": data["status"],
        "created_at": data["created_at"],
        "last_message_at": data["last_message_at"],
        "message_count": data["message_count"],
        "last_message": data["last_message"],
        "inbox_state": data["inbox_state"],
    }


def sort_key(session_data):
    status_rank = {
        "follow_up_due": 0,
        "awaiting_reply": 1,
        "new": 2,
        "active": 3,
        "qualified": 4,
        "archived": 5,
    }
    return (
        status_rank.get(session_data["inbox_state"], 99),
        -session_data["unread_for_agent"],
        session_data["last_message_at"],
    )


def customer_sort_key(session_data):
    last_message = session_data["last_message_at"] or session_data["created_at"]
    return last_message


def update_session_activity(session: ChatSession, role: str, created_at):
    session.last_message_at = created_at
    if role == "user":
        session.last_user_message_at = created_at
        session.unread_for_agent += 1
        session.unread_for_user = 0
    else:
        session.last_agent_message_at = created_at
        session.unread_for_user += 1
        session.unread_for_agent = 0
        if session.status == "new":
            session.status = "active"
    session.save(
        update_fields=[
            "last_message_at",
            "last_user_message_at",
            "last_agent_message_at",
            "unread_for_agent",
            "unread_for_user",
            "status",
        ]
    )


@csrf_exempt
def sessions_view(request):
    """GET - list all sessions (realtor hub). POST - create new session."""

    if request.method == "GET":
        sessions = ChatSession.objects.all()
        data = sorted([serialize_session(session) for session in sessions], key=sort_key)
        return JsonResponse({"sessions": data})

    if request.method == "POST":
        try:
            body = json.loads(request.body or "{}")
            listing_id = body.get("listingId")
            name = body.get("name", "").strip()
            email = body.get("email", "").strip().lower()
            first_message = body.get("message", "").strip()
            conversation_kind = body.get("conversationKind", "listing_specific")
            realtor_name = body.get("realtorName", "").strip() or DEFAULT_REALTOR["name"]
            customer_account_id = body.get("customerAccountId")

            if not name or not email:
                return JsonResponse(
                    {"error": "name and email are required"}, status=400
                )

            phone = body.get("phone", "")
            listing_id = int(listing_id or 0)
            listing_address = body.get("listingAddress", "")
            if conversation_kind == "general_realtor" and not listing_address and realtor_name:
                listing_address = f"General inquiry for {realtor_name}"
            greeting = build_greeting(
                realtor_name=realtor_name,
                listing_address=listing_address,
                conversation_kind=conversation_kind,
            )
            now = timezone.now()
            lead = upsert_lead_for_session(
                name=name,
                email=email,
                phone=phone,
                listing_address=listing_address,
                inquiry_intent=body.get("inquiryIntent", "general"),
                first_message=first_message,
            )
            session = ChatSession.objects.create(
                listing_id=listing_id,
                listing_address=listing_address,
                listing_price=body.get("listingPrice", ""),
                conversation_kind=conversation_kind,
                customer_account_id=int(customer_account_id) if customer_account_id is not None else None,
                realtor_key=body.get("realtorKey", "").strip() or DEFAULT_REALTOR["key"],
                realtor_name=realtor_name,
                realtor_email=body.get("realtorEmail", "").strip() or DEFAULT_REALTOR["email"],
                realtor_phone=body.get("realtorPhone", "").strip() or DEFAULT_REALTOR["phone"],
                lead_id=lead.id,
                user_name=name,
                user_email=email,
                user_phone=phone,
                inquiry_intent=body.get("inquiryIntent", "general"),
                preferred_contact_method=body.get(
                    "preferredContactMethod", "phone" if phone else "email"
                ),
                source=body.get("source", "chat_inquiry"),
                next_follow_up_at=now + timedelta(days=2),
                last_message_at=now,
                last_agent_message_at=now,
                unread_for_user=1,
            )

            ChatMessage.objects.create(session=session, role="agent", content=greeting)

            return JsonResponse(
                {"sessionId": str(session.id), "session": serialize_session(session)},
                status=201,
            )
        except Exception as exc:
            return JsonResponse({"error": str(exc)}, status=500)

    return JsonResponse({"error": "Method not allowed"}, status=405)


@csrf_exempt
@require_http_methods(["GET"])
def customer_sessions_view(request):
    email = request.GET.get("email", "").strip().lower()
    customer_account_id = request.GET.get("customer_account_id", "").strip()
    if not email and not customer_account_id:
        return JsonResponse({"error": "email or customer_account_id is required"}, status=400)

    filters = Q()
    if email:
        filters |= Q(user_email__iexact=email)
    if customer_account_id:
        filters |= Q(customer_account_id=int(customer_account_id))

    sessions = ChatSession.objects.filter(filters).order_by("-last_message_at", "-created_at")
    data = sorted(
        [serialize_customer_session(session) for session in sessions],
        key=customer_sort_key,
        reverse=True,
    )
    return JsonResponse({"sessions": data})


@csrf_exempt
@require_http_methods(["POST"])
def claim_customer_sessions_view(request):
    if not is_internal_request(request):
        return JsonResponse({"error": "Unauthorized"}, status=401)

    try:
        body = json.loads(request.body or "{}")
        email = str(body.get("email", "")).strip().lower()
        customer_account_id = body.get("customerAccountId")
        if not email or customer_account_id is None:
            return JsonResponse({"error": "email and customerAccountId are required"}, status=400)

        updated = ChatSession.objects.filter(
            Q(user_email__iexact=email) | Q(customer_account_id=int(customer_account_id))
        ).update(customer_account_id=int(customer_account_id))

        return JsonResponse({"updated": updated})
    except Exception as exc:
        return JsonResponse({"error": str(exc)}, status=500)


@csrf_exempt
@require_http_methods(["GET", "PATCH"])
def get_session(request, session_id):
    try:
        session = ChatSession.objects.get(id=session_id)

        if request.method == "GET":
            return JsonResponse(serialize_session(session))

        body = json.loads(request.body or "{}")
        update_fields = []

        for field in ("status", "priority", "assigned_to", "preferred_contact_method", "inquiry_intent"):
            if field in body and body.get(field) is not None:
                setattr(session, field, body.get(field))
                update_fields.append(field)

        if "next_follow_up_at" in body:
            raw_follow_up = body.get("next_follow_up_at")
            session.next_follow_up_at = (
                timezone.datetime.fromisoformat(raw_follow_up.replace("Z", "+00:00"))
                if raw_follow_up
                else None
            )
            update_fields.append("next_follow_up_at")

        if "customer_account_id" in body and body.get("customer_account_id") is not None:
            session.customer_account_id = int(body.get("customer_account_id"))
            update_fields.append("customer_account_id")

        mark_read_for = body.get("mark_read_for")
        if mark_read_for == "agent":
            session.unread_for_agent = 0
            update_fields.append("unread_for_agent")
        elif mark_read_for == "user":
            session.unread_for_user = 0
            update_fields.append("unread_for_user")

        if update_fields:
            session.save(update_fields=update_fields)

        return JsonResponse(serialize_session(session))
    except ChatSession.DoesNotExist:
        return JsonResponse({"error": "Session not found"}, status=404)
    except Exception as exc:
        return JsonResponse({"error": str(exc)}, status=500)


@csrf_exempt
def session_messages(request, session_id):
    try:
        session = ChatSession.objects.get(id=session_id)
    except ChatSession.DoesNotExist:
        return JsonResponse({"error": "Session not found"}, status=404)

    if request.method == "GET":
        msgs = session.messages.order_by("created_at")
        return JsonResponse({"messages": ChatMessageSerializer(msgs, many=True).data})

    if request.method == "POST":
        try:
            body = json.loads(request.body or "{}")
            content = body.get("content", "").strip()
            role = body.get("role", "user")
            if not content:
                return JsonResponse({"error": "content is required"}, status=400)
            if role not in ("user", "agent"):
                role = "user"

            msg = ChatMessage.objects.create(session=session, role=role, content=content)
            update_session_activity(session, role, msg.created_at)
            return JsonResponse(ChatMessageSerializer(msg).data, status=201)
        except Exception as exc:
            return JsonResponse({"error": str(exc)}, status=500)

    return JsonResponse({"error": "Method not allowed"}, status=405)
