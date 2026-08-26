from django.shortcuts import render
from .models import BillingModel
from .serializers import BillingSerializer
from rest_framework import generics
# Create your views here.

class BillingView(generics.ListCreateAPIView):
    queryset=BillingModel.objects.all()
    serializer_class=BillingSerializer