from django.shortcuts import render
from .models import DoctorModel
from .serializers import DoctorSerializer
from rest_framework import generics
from accounts.permission import IsDoctor
# Create your views here.

class DoctorView(generics.ListCreateAPIView):
    queryset=DoctorModel.objects.all()
    serializer_class=DoctorSerializer
    permission_classes=[IsDoctor]
  

class DoctorGetView(generics.RetrieveUpdateDestroyAPIView):
    queryset=DoctorModel.objects.all()
    serializer_class=DoctorSerializer
    permission_classes=[IsDoctor]
   