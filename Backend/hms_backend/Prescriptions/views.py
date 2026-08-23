from django.shortcuts import render
from .models import PrescriptionModel
from .serializers import PrescriptionSerializer
from rest_framework import generics
# Create your views here.

class PrescriptionView(generics.ListCreateAPIView):
    queryset=PrescriptionModel.objects.all()
    serializer_class=PrescriptionSerializer

