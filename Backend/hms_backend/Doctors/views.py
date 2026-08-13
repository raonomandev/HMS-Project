from django.shortcuts import render
from .models import DoctorModel
from .serializers import DoctorSerializer
from rest_framework import generics
# Create your views here.

class DoctorView(generics.ListCreateAPIView):
    queryset=DoctorModel.objects.all()
    serializer_class=DoctorSerializer

class DoctorGetView(generics.RetrieveUpdateDestroyAPIView):
    queryset=DoctorModel.objects.all()
    serializer_class=DoctorSerializer