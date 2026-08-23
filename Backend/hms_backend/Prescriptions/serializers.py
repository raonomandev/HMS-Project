from .models import PrescriptionModel
from rest_framework import serializers

class PrescriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model=PrescriptionModel
        fields='__all__'

        