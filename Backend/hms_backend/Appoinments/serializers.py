from http.client import CREATED

from rest_framework import serializers
from .models import AppoinmentModel



class AppoinmentSerializer(serializers.ModelSerializer):
    class Meta:
        model=AppoinmentModel
        fields='__all__'

    def create(self,validated_data):
        patient=validated_data['Patient']
        doctor=validated_data['Doctor']

        if_already_exists=AppoinmentModel.objects.filter(Patient=patient, Doctor=doctor ).exists()
        if if_already_exists:
            raise serializers.ValidationError("This Appoiment Already Exists")
        return AppoinmentModel.objects.create(Patient=patient, Doctor=doctor)