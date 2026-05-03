from decimal import Decimal

from django.core.management.base import BaseCommand

from listings.models import Listing


class Command(BaseCommand):
    help = "Seed the database with sample real estate listings."

    def handle(self, *args, **options):
        sample_listings = [
            {
                "title": "Modern Waterfront Condo",
                "description": "Bright waterfront condo with floor-to-ceiling windows and a private balcony overlooking the marina.",
                "price": Decimal("685000.00"),
                "property_type": "condo",
                "status": "for_sale",
                "bedrooms": 2,
                "bathrooms": Decimal("2.0"),
                "area_sqft": 1180,
                "address": "12 Harbor Point Drive",
                "city": "Miami",
                "neighborhood": "Brickell",
                "has_garage": True,
                "has_yard": False,
                "has_pool": True,
            },
            {
                "title": "Classic Family House",
                "description": "Spacious family home with a renovated kitchen, fenced backyard, and room to grow.",
                "price": Decimal("459900.00"),
                "property_type": "house",
                "status": "for_sale",
                "bedrooms": 4,
                "bathrooms": Decimal("2.5"),
                "area_sqft": 2450,
                "address": "84 Maple Ridge Lane",
                "city": "Austin",
                "neighborhood": "Cedar Park",
                "has_garage": True,
                "has_yard": True,
                "has_pool": False,
            },
            {
                "title": "Downtown Loft Apartment",
                "description": "Industrial-style loft in the heart of downtown with open living space and skyline views.",
                "price": Decimal("3200.00"),
                "property_type": "apartment",
                "status": "for_rent",
                "bedrooms": 1,
                "bathrooms": Decimal("1.0"),
                "area_sqft": 860,
                "address": "210 Market Street, Unit 9B",
                "city": "Chicago",
                "neighborhood": "West Loop",
                "has_garage": False,
                "has_yard": False,
                "has_pool": False,
            },
            {
                "title": "Suburban Townhouse Retreat",
                "description": "Three-level townhouse with attached garage, home office nook, and easy commuter access.",
                "price": Decimal("389000.00"),
                "property_type": "townhouse",
                "status": "for_sale",
                "bedrooms": 3,
                "bathrooms": Decimal("2.5"),
                "area_sqft": 1760,
                "address": "55 Willow Commons",
                "city": "Seattle",
                "neighborhood": "Northgate",
                "has_garage": True,
                "has_yard": False,
                "has_pool": False,
            },
            {
                "title": "Poolside Desert Estate",
                "description": "Luxury desert home with resort-style pool, covered patio, and mountain views.",
                "price": Decimal("975000.00"),
                "property_type": "house",
                "status": "for_sale",
                "bedrooms": 5,
                "bathrooms": Decimal("4.0"),
                "area_sqft": 3625,
                "address": "902 Canyon Vista Road",
                "city": "Phoenix",
                "neighborhood": "Paradise Valley",
                "has_garage": True,
                "has_yard": True,
                "has_pool": True,
            },
            {
                "title": "Recently Sold Urban Condo",
                "description": "Stylish condo near restaurants and transit, featuring smart-home updates and concierge amenities.",
                "price": Decimal("540000.00"),
                "property_type": "condo",
                "status": "sold",
                "bedrooms": 2,
                "bathrooms": Decimal("2.0"),
                "area_sqft": 1045,
                "address": "18 Monroe Avenue, Unit 14C",
                "city": "Denver",
                "neighborhood": "LoDo",
                "has_garage": True,
                "has_yard": False,
                "has_pool": False,
            },
        ]

        created_count = 0
        updated_count = 0

        for listing_data in sample_listings:
            listing, created = Listing.objects.update_or_create(
                title=listing_data["title"],
                defaults=listing_data,
            )
            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed complete. Created {created_count} listings and updated {updated_count} listings."
            )
        )
