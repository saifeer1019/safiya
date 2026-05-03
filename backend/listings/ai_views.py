import json

import anthropic
from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt


@csrf_exempt
def ai_chat_view(request):
    if request.method != "POST":
        return JsonResponse({"error": "Only POST is allowed."}, status=405)

    try:
        body = json.loads(request.body or "{}")
        messages = body.get("messages", [])

        if not settings.ANTHROPIC_API_KEY:
            return JsonResponse({"reply": "AI agent not configured yet."}, status=200)

        client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        response = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1000,
            system="You are Safiyya, a helpful real estate assistant who helps users explore homes, neighborhoods, and buying or renting options.",
            messages=messages,
        )

        reply = ""
        if response.content:
            reply = getattr(response.content[0], "text", "")

        return JsonResponse({"reply": reply}, status=200)
    except Exception as exc:
        return JsonResponse({"error": str(exc)}, status=500)
