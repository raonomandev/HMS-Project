from django.shortcuts import render
from .models import AppoinmentModel
from .serializers import AppoinmentSerializer
from rest_framework import generics
# Create your views here.

class AppoinmentView(generics.ListCreateAPIView):
    queryset=AppoinmentModel.objects.all()
    serializer_class=AppoinmentSerializer
  
class AppoinmentGetView(generics.RetrieveUpdateDestroyAPIView):
    queryset=AppoinmentModel.objects.all()
    serializer_class=AppoinmentSerializer
 
