from rest_framework.views import APIView
from rest_framework.response import Response
from .models import ClinicDetail
from .serializers import ClinicDetailSerializer


class ClinicDetailView(APIView):
    def get(self, request):
        data = ClinicDetail.objects.all()
        serializer = ClinicDetailSerializer(data, many=True)
        return Response(serializer.data)