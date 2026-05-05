from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("listings", "0006_chatsession_workflow_fields"),
    ]

    operations = [
        migrations.CreateModel(
            name="Lead",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=255)),
                ("email", models.EmailField(max_length=254)),
                ("phone", models.CharField(blank=True, max_length=20)),
                ("status", models.CharField(choices=[("Hot", "Hot"), ("Warm", "Warm"), ("Cold", "Cold")], default="Warm", max_length=50)),
                ("property_interest", models.CharField(blank=True, max_length=255)),
                ("budget", models.CharField(blank=True, max_length=100)),
                ("source", models.CharField(blank=True, max_length=100)),
                ("notes", models.TextField(blank=True)),
                ("last_contact", models.DateTimeField(blank=True, null=True)),
                ("next_follow_up", models.DateTimeField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={"ordering": ["next_follow_up", "-updated_at", "-created_at"]},
        ),
    ]
