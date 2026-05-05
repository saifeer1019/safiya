import uuid

from django.db import models
from django.utils import timezone


class Listing(models.Model):
    PROPERTY_TYPES = [
        ("house", "House"),
        ("condo", "Condo"),
        ("townhouse", "Townhouse"),
        ("apartment", "Apartment"),
    ]
    STATUS = [
        ("for_sale", "For Sale"),
        ("for_rent", "For Rent"),
        ("sold", "Sold"),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=12, decimal_places=2)
    property_type = models.CharField(max_length=20, choices=PROPERTY_TYPES)
    status = models.CharField(max_length=20, choices=STATUS, default="for_sale")
    bedrooms = models.IntegerField()
    bathrooms = models.DecimalField(max_digits=3, decimal_places=1)
    area_sqft = models.IntegerField(null=True, blank=True)
    address = models.CharField(max_length=300)
    city = models.CharField(max_length=100)
    neighborhood = models.CharField(max_length=100, blank=True)
    image = models.ImageField(upload_to="listings/", null=True, blank=True)
    has_garage = models.BooleanField(default=False)
    has_yard = models.BooleanField(default=False)
    has_pool = models.BooleanField(default=False)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title


class ListingImage(models.Model):
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="listings/")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order"]

    def __str__(self) -> str:
        return f"Image {self.order} for {self.listing.title}"


class Lead(models.Model):
    STATUS_CHOICES = [
        ("Hot", "Hot"),
        ("Warm", "Warm"),
        ("Cold", "Cold"),
    ]

    name = models.CharField(max_length=255)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default="Warm")
    property_interest = models.CharField(max_length=255, blank=True)
    budget = models.CharField(max_length=100, blank=True)
    source = models.CharField(max_length=100, blank=True)
    notes = models.TextField(blank=True)
    last_contact = models.DateTimeField(null=True, blank=True)
    next_follow_up = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["next_follow_up", "-updated_at", "-created_at"]

    def __str__(self) -> str:
        return f"{self.name} ({self.status})"


class ChatSession(models.Model):
    CONVERSATION_KIND_CHOICES = [
        ("listing_specific", "Listing Specific"),
        ("general_realtor", "General Realtor"),
    ]
    STATUS_CHOICES = [
        ("new", "New"),
        ("active", "Active"),
        ("qualified", "Qualified"),
        ("archived", "Archived"),
    ]
    PRIORITY_CHOICES = [
        ("low", "Low"),
        ("medium", "Medium"),
        ("high", "High"),
    ]
    CONTACT_METHOD_CHOICES = [
        ("email", "Email"),
        ("phone", "Phone"),
        ("whatsapp", "WhatsApp"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    listing_id = models.IntegerField()
    listing_address = models.TextField(blank=True)
    listing_price = models.CharField(max_length=100, blank=True)
    conversation_kind = models.CharField(
        max_length=30, choices=CONVERSATION_KIND_CHOICES, default="listing_specific"
    )
    customer_account_id = models.IntegerField(null=True, blank=True)
    realtor_key = models.CharField(max_length=100, blank=True)
    realtor_name = models.CharField(max_length=255, blank=True)
    realtor_email = models.EmailField(blank=True)
    realtor_phone = models.CharField(max_length=20, blank=True)
    lead_id = models.IntegerField(null=True, blank=True)
    user_name = models.CharField(max_length=255)
    user_email = models.EmailField()
    user_phone = models.CharField(max_length=20, blank=True)
    inquiry_intent = models.CharField(max_length=50, default="general")
    preferred_contact_method = models.CharField(
        max_length=20, choices=CONTACT_METHOD_CHOICES, default="email"
    )
    source = models.CharField(max_length=50, default="chat_inquiry")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="new")
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default="medium")
    assigned_to = models.CharField(max_length=255, blank=True)
    last_message_at = models.DateTimeField(default=timezone.now)
    last_user_message_at = models.DateTimeField(null=True, blank=True)
    last_agent_message_at = models.DateTimeField(null=True, blank=True)
    unread_for_agent = models.PositiveIntegerField(default=0)
    unread_for_user = models.PositiveIntegerField(default=0)
    next_follow_up_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-last_message_at", "-created_at"]

    def __str__(self) -> str:
        return f"Chat {self.id} - {self.user_name}"


class ChatMessage(models.Model):
    ROLE_CHOICES = [("user", "User"), ("agent", "Agent")]

    session = models.ForeignKey(ChatSession, on_delete=models.CASCADE, related_name="messages")
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self) -> str:
        return f"{self.role} in {self.session_id}"
