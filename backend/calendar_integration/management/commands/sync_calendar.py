import time
import datetime
from django.core.management.base import BaseCommand
from calendar_integration.push_appointments import push_all_appointments  

class Command(BaseCommand):
    help = "Continuously syncs appointments to Google Calendar"

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS("Starting Google Calendar sync... Press Ctrl+C to stop."))
        try:
            while True:
                push_all_appointments()
                time.sleep(60)  
        except KeyboardInterrupt:
            self.stdout.write(self.style.WARNING("Stopped Google Calendar sync."))