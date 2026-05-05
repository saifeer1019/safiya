from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("listings", "0007_lead"),
    ]

    operations = [
        migrations.AddField(
            model_name="chatsession",
            name="conversation_kind",
            field=models.CharField(
                choices=[("listing_specific", "Listing Specific"), ("general_realtor", "General Realtor")],
                default="listing_specific",
                max_length=30,
            ),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="realtor_email",
            field=models.EmailField(blank=True, max_length=254),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="realtor_key",
            field=models.CharField(blank=True, max_length=100),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="realtor_name",
            field=models.CharField(blank=True, max_length=255),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="realtor_phone",
            field=models.CharField(blank=True, max_length=20),
        ),
    ]
