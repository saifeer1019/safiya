from rest_framework import serializers

from .models import ChatMessage, ChatSession, Lead, Listing, ListingImage


class ListingImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = ListingImage
        fields = ["id", "image_url", "order"]

    def get_image_url(self, obj: ListingImage) -> str | None:
        if not obj.image:
            return None
        request = self.context.get("request")
        url = obj.image.url
        return request.build_absolute_uri(url) if request else url


class ListingSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    images = ListingImageSerializer(many=True, read_only=True)

    class Meta:
        model = Listing
        fields = "__all__"

    def get_image_url(self, obj: Listing) -> str | None:
        if not obj.image:
            return None
        request = self.context.get("request")
        url = obj.image.url
        return request.build_absolute_uri(url) if request else url


class ChatMessageSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = ChatMessage
        fields = ["id", "role", "content", "created_at"]

    def get_role(self, obj: ChatMessage) -> str:
        return "agent" if obj.role == "assistant" else obj.role


class ChatSessionSerializer(serializers.ModelSerializer):
    messages = ChatMessageSerializer(many=True, read_only=True)

    class Meta:
        model = ChatSession
        fields = [
            "id",
            "listing_id",
            "listing_address",
            "listing_price",
            "conversation_kind",
            "customer_account_id",
            "realtor_key",
            "realtor_name",
            "realtor_email",
            "realtor_phone",
            "lead_id",
            "user_name",
            "user_email",
            "user_phone",
            "inquiry_intent",
            "preferred_contact_method",
            "source",
            "status",
            "priority",
            "assigned_to",
            "last_message_at",
            "last_user_message_at",
            "last_agent_message_at",
            "unread_for_agent",
            "unread_for_user",
            "next_follow_up_at",
            "created_at",
            "messages",
        ]


class LeadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = [
            "id",
            "name",
            "email",
            "phone",
            "status",
            "property_interest",
            "budget",
            "source",
            "notes",
            "last_contact",
            "next_follow_up",
            "created_at",
            "updated_at",
        ]
