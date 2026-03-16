from django.http import JsonResponse
from .models import Clinic

def list_clinics(request):
    clinics = Clinic.objects.all().values('clinic_id', 'clinic_name', 'address', 'postcode')
    return JsonResponse(list(clinics), safe=False)