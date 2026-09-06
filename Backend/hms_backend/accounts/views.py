from math import log

from django.shortcuts import render
from .models import User
from .serializers import Permissionserializer
from rest_framework import generics
from rest_framework.permissions import AllowAny

# Create your views here.

class PermissionView(generics.CreateAPIView):
    queryset=User.objects.all()
    serializer_class=Permissionserializer
    permission_classes=[AllowAny]
    
       


class UserGetView(generics.RetrieveDestroyAPIView):
    queryset=User.objects.all()
    serializer_class=Permissionserializer
    permission_classes=[AllowAny]