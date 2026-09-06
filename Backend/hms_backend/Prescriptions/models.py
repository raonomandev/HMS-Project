from django.db import models
from Patients.models import PatientModel
from Doctors.models import DoctorModel
from Appoinments.models import AppoinmentModel
# Create your models here.

class PrescriptionModel(models.Model):
    medication=(
        ('Amoxicilin', 'Amoxicilin'),
        ('Metformin', 'Metformin'),
        ('Sumatriptan', 'Sumatriptan'),
        ('Aspirin', 'Aspirin'),
        ('Salbutamol', 'Salbutamol'),
    )
    dosage=(
        ('500mg · 2/day', '500mg · 2/day'),
        ('850mg · 2/day', '850mg · 2/day'),
        ('50mg · 1/day', '50mg · 1/day'),
        ('75mg · 1/day', '75mg · 1/day'),
        ('100mcg · 2/day', '100mcg · 2/day'),
    )
    patient=models.ForeignKey(PatientModel, on_delete=models.CASCADE)
    doctor=models.ForeignKey(DoctorModel, on_delete=models.CASCADE)
    appoinment=models.ForeignKey(AppoinmentModel, on_delete=models.CASCADE, null=True, blank=True)
    Medication=models.CharField(max_length=100, choices=medication, default='Amoxicilin')
    Dosage=models.CharField(max_length=100, choices=dosage, default='100mcg · 2/day')
    status=models.BooleanField(default=True)
    Date=models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.patient.name} - {self.Medication.capitalize}'
