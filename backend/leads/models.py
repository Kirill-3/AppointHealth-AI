from django.db import models
import uuid

class Lead(models.Model):
    lead_id                    = models.UUIDField(primary_key=True, default=uuid.uuid4)
    customer_id                = models.UUIDField(null=True, blank=True)
    qualifying_detail          = models.TextField(null=True, blank=True)
    preferred_contact_datetime = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'leads'
        managed = False
        ordering = ['-lead_id']

    def __str__(self):
        return str(self.lead_id)