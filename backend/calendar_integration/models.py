from django.db import models
class Appointment(models.Model):
    STATUS_CHOICES = [
        ("Going Ahead", "Going Ahead"),
        ("Cancelled", "Cancelled"),
        ("Completed", "Completed"),
    ]

    patient_name = models.CharField(max_length=255)
    patient_email = models.EmailField()
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    notes = models.TextField(blank=True, null=True)
    location = models.CharField(max_length=255, default="Cardiff Clinic")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Going Ahead")
    pushed_to_calendar = models.BooleanField(default=False) 
    def __str__(self):
        return f"{self.patient_name} - {self.start_time.strftime('%Y-%m-%d %H:%M')}"