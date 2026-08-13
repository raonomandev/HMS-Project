from django.shortcuts import render
from .models import PatientModel
from .serializers import PatientSerializer
from rest_framework import generics
# Create your views here.

class PatientView(generics.ListCreateAPIView):
    queryset=PatientModel.objects.all()
    serializer_class=PatientSerializer

class PatientGetView(generics.RetrieveUpdateDestroyAPIView):
    queryset=PatientModel.objects.all()
    serializer_class=PatientSerializer