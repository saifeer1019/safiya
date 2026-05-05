from django.db import migrations, models
import django.utils.timezone


class Migration(migrations.Migration):
    dependencies = [
        ("listings", "0005_alter_chatmessage_role"),
    ]

    operations = [
        migrations.AddField(
            model_name="chatsession",
            name="assigned_to",
            field=models.CharField(blank=True, max_length=255),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="inquiry_intent",
            field=models.CharField(default="general", max_length=50),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="last_agent_message_at",
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="last_message_at",
            field=models.DateTimeField(default=django.utils.timezone.now),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="last_user_message_at",
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="lead_id",
            field=models.IntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="next_follow_up_at",
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="preferred_contact_method",
            field=models.CharField(
                choices=[("email", "Email"), ("phone", "Phone"), ("whatsapp", "WhatsApp")],
                default="email",
                max_length=20,
            ),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="priority",
            field=models.CharField(
                choices=[("low", "Low"), ("medium", "Medium"), ("high", "High")],
                default="medium",
                max_length=20,
            ),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="source",
            field=models.CharField(default="chat_inquiry", max_length=50),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="status",
            field=models.CharField(
                choices=[
                    ("new", "New"),
                    ("active", "Active"),
                    ("qualified", "Qualified"),
                    ("archived", "Archived"),
                ],
                default="new",
                max_length=20,
            ),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="unread_for_agent",
            field=models.PositiveIntegerField(default=0),
        ),
        migrations.AddField(
            model_name="chatsession",
            name="unread_for_user",
            field=models.PositiveIntegerField(default=0),
        ),
        migrations.AlterModelOptions(
            name="chatsession",
            options={"ordering": ["-last_message_at", "-created_at"]},
        ),
    ]
