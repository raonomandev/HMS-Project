from .models import PrescriptionModel
from rest_framework import serializers

class PrescriptionSerializer(serializers.ModelSerializer):
    patient_name=serializers.CharField(source='patient.name', read_only=True)
    doctor_name=serializers.CharField(source='doctor.Doctor_Name', read_only=True)
    appoinment_Date=serializers.CharField(source='appoinment.Date', read_only=True)
    class Meta:
        model=PrescriptionModel
        fields=['id', 'patient','patient_name', 'doctor','doctor_name', 'appoinment','appoinment_Date', 'Medication', 'status','Dosage', 'Date']