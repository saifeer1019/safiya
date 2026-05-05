import json
from datetime import timedelta

from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import Lead
from .serializers import LeadSerializer


@csrf_exempt
def leads_view(request):
    if request.method == "GET":
        status = request.GET.get("status")
        limit = int(request.GET.get("limit", "50"))
        offset = int(request.GET.get("offset", "0"))

        leads = Lead.objects.all()
        if status:
            leads = leads.filter(status=status)

        total_count = leads.count()
        leads = leads[offset : offset + limit]
        return JsonResponse(
            {"leads": LeadSerializer(leads, many=True).data, "count": total_count}
        )

    if request.method == "POST":
        try:
            body = json.loads(request.body or "{}")
            lead = Lead.objects.create(
                name=body.get("name", "").strip(),
                email=body.get("email", "").strip(),
                phone=body.get("phone", "").strip(),
                status=body.get("status", "Warm"),
                property_interest=body.get("propertyInterest", "").strip(),
                budget=body.get("budget", "").strip(),
                source=body.get("source", "").strip(),
                notes=body.get("notes", "").strip(),
                last_contact=timezone.now(),
                next_follow_up=timezone.now() + timedelta(days=7),
            )
            return JsonResponse(LeadSerializer(lead).data, status=201)
        except Exception as exc:
            return JsonResponse({"error": str(exc)}, status=500)

    return JsonResponse({"error": "Method not allowed"}, status=405)


@csrf_exempt
@require_http_methods(["GET", "PUT", "DELETE"])
def lead_detail_view(request, lead_id):
    try:
        lead = Lead.objects.get(id=lead_id)
    except Lead.DoesNotExist:
        return JsonResponse({"error": "Lead not found"}, status=404)

    if request.method == "GET":
        return JsonResponse(LeadSerializer(lead).data)

    if request.method == "PUT":
        try:
            body = json.loads(request.body or "{}")
            lead.name = body.get("name", lead.name)
            lead.email = body.get("email", lead.email)
            lead.phone = body.get("phone", lead.phone)
            lead.status = body.get("status", lead.status)
            lead.property_interest = body.get("propertyInterest", lead.property_interest)
            lead.budget = body.get("budget", lead.budget)
            lead.notes = body.get("notes", lead.notes)
            lead.next_follow_up = (
                timezone.datetime.fromisoformat(body["nextFollowUp"].replace("Z", "+00:00"))
                if body.get("nextFollowUp")
                else None
            )
            lead.save()
            return JsonResponse(LeadSerializer(lead).data)
        except Exception as exc:
            return JsonResponse({"error": str(exc)}, status=500)

    lead.delete()
    return JsonResponse({"success": True})
