from rest_framework import serializers

from .models import Listing


class ListingSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Listing
        fields = "__all__"

    def get_image_url(self, obj: Listing) -> str | None:
        if not obj.image:
            return None

        request = self.context.get("request")
        image_url = obj.image.url

        if request is None:
            return image_url

        return request.build_absolute_uri(image_url)
