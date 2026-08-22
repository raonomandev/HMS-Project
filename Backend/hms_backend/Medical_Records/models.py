from django.db import models
from Doctors.models import DoctorModel
from Patients.models import PatientModel
from Appoinments.models import AppoinmentModel
# Create your models here.

class Medical_Record_Model(models.Model):
    patient=models.ForeignKey(PatientModel, on_delete=models.CASCADE)
    doctor=models.ForeignKey(DoctorModel, on_delete=models.CASCADE)
    Diagnose=models.TextField()
    appoinment=models.ForeignKey(AppoinmentModel, on_delete=models.CASCADE)
    Date=models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.patient.patient_name} - {self.appoinment.Date}'