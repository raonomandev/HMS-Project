from rest_framework import serializers
from .models import DoctorModel

class DoctorSerializer(serializers.ModelSerializer):
    class Meta:
        model=DoctorModel
        fields=['id','Doctor_Name', 'Age', 'Gender', 'Department', 'Experience', 'Phone', 'Status']

        def create(self, validated_data):
            doctor=DoctorModel.objects.create(
                Dcotor_Name=validated_data['Doctor_Name'],
                Age=validated_data['Age'],
                Gender=validated_data['Gender'],
                Department=validated_data['Department'],
                Experience=validated_data['Experience'],
                Phone=validated_data['Phone'],
                Status=validated_data['Status'],
            )
            return doctor