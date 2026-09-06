from django.shortcuts import render
from .models import Medical_Record_Model
from .serializers import Medical_Record_Serializer
from rest_framework import generics
# Create your views here.

class Medical_Record_View(generics.ListCreateAPIView):
    queryset=Medical_Record_Model.objects.all()
    serializer_class=Medical_Record_Serializer
  

class Medical_Record_Get(generics.RetrieveUpdateDestroyAPIView):
    queryset=Medical_Record_Model.objects.all().order_by('-patient_id')
    serializer_class=Medical_Record_Serializer
    