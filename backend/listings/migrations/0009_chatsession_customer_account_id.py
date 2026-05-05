from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("listings", "0008_chatsession_realtor_fields"),
    ]

    operations = [
        migrations.AddField(
            model_name="chatsession",
            name="customer_account_id",
            field=models.IntegerField(blank=True, null=True),
        ),
    ]
