
from django.db import models
from Patients.models import PatientModel
from Doctors.models import DoctorModel

# Create your models here.
class AppoinmentModel(models.Model):
    Patient = models.ForeignKey(
        PatientModel,
        on_delete=models.CASCADE
    )

    Doctor = models.ForeignKey(
        DoctorModel,
        on_delete=models.CASCADE
    )

    Date = models.DateTimeField(auto_now_add=True)

    Status = models.BooleanField(default=True)

    def __str__(self):
        return str(self.Patient)
