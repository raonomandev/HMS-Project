from .models import Permissionmodel
from rest_framework import serializers

class Permissionserializer(serializers.ModelSerializer):
    class Meta:
        model=Permissionmodel
        fields="__all__"

