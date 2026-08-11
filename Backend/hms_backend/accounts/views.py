from django.shortcuts import render
from .models import Permissionmodel
from .serializers import Permissionserializer
from rest_framework import generics
# from rest_framework.permissions import IsAuthenticated
# Create your views here.

class PermissionView(generics.ListCreateAPIView):
    queryset=Permissionmodel.objects.all()
    serializer_class=Permissionserializer
    # permission_classes=[IsAuthenticated]


class UserGetView(generics.RetrieveDestroyAPIView):
    queryset=Permissionmodel.objects.all()
    serializer_class=Permissionserializer