from django.shortcuts import render
from .models import PatientModel
from .serializers import PatientSerializer
from rest_framework import generics
from accounts.permission import IsPatient
# Create your views here.

class PatientView(generics.ListCreateAPIView):
    queryset=PatientModel.objects.all()
    serializer_class=PatientSerializer
    permission_classes=[IsPatient]

class PatientGetView(generics.RetrieveUpdateDestroyAPIView):
    queryset=PatientModel.objects.all()
    serializer_class=PatientSerializer
    permission_classes=[IsPatient]