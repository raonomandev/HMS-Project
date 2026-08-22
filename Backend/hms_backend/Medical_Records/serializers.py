from .models import Medical_Record_Model
from rest_framework import serializers


class Medical_Record_Serializer(serializers.ModelSerializer):
    patient_name=serializers.CharField(source="patient.patient_name", read_only=True)
    doctor_name=serializers.CharField(source='doctor.Doctor_Name', read_only=True)
    appoinment_date=serializers.DateTimeField(source='appoinment.Date', read_only=True)

    class Meta:
        model=Medical_Record_Model
        fields=['id', 'patient', 'patient_name', 'doctor', 'doctor_name','appoinment', 'appoinment_date', 'Diagnose', 'Date'] 