from django.db import models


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
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title
