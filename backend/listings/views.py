from rest_framework import generics

from .models import Listing
from .serializers import ListingSerializer


class ListingListView(generics.ListAPIView):
    serializer_class = ListingSerializer

    def get_queryset(self):
        queryset = Listing.objects.all()
        params = self.request.query_params

        property_type = params.get("property_type")
        status = params.get("status")
        city = params.get("city")
        bedrooms = params.get("bedrooms")
        min_price = params.get("min_price")
        max_price = params.get("max_price")

        if property_type:
            queryset = queryset.filter(property_type=property_type)
        if status:
            queryset = queryset.filter(status=status)
        if city:
            queryset = queryset.filter(city__iexact=city)
        if bedrooms:
            queryset = queryset.filter(bedrooms=bedrooms)
        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        if max_price:
            queryset = queryset.filter(price__lte=max_price)

        return queryset


class ListingDetailView(generics.RetrieveAPIView):
    queryset = Listing.objects.all()
    serializer_class = ListingSerializer
