from asyncio import Condition

from django.db.migrations import serializer
from rest_framework import serializers
from .models import PatientModel


class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model=PatientModel
        fields='__all__'

        def create (self,validated_data):
            user=PatientModel.objects.create(
                patient_name=validated_data['patient_name'],
                Age=validated_data['Age'],
                Gender=validated_data['Gender'],
                phone=validated_data['phone'],
                Condition=validated_data['Condition'],
                Status=validated_data['Status']
            )
            return user
