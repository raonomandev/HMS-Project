from .models import Permissionmodel
from rest_framework import serializers

class Permissionserializer(serializers.ModelSerializer):
    password=serializers.CharField(write_only=True)
    class Meta:
        model=Permissionmodel
        fields="__all__"

