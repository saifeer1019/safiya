from django.contrib import admin

from .models import Lead, Listing, ListingImage


class ListingImageInline(admin.TabularInline):
    model = ListingImage
    extra = 3
    fields = ("image", "order")


@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "city",
        "price",
        "property_type",
        "status",
        "bedrooms",
    )
    inlines = [ListingImageInline]


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "phone", "status", "property_interest", "next_follow_up")
    search_fields = ("name", "email", "phone", "property_interest")
    list_filter = ("status", "source")
