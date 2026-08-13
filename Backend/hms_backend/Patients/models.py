from django.db import models

# Create your models here.
class PatientModel(models.Model):
    gender=(
        ('Male', 'Male'),
        ('Female', 'Female'),
        ('other', 'other'),
    )
    condition=(
        ('Migraine', 'Migraine'),
        ('Hypertension', 'Hypertension'),
        ('Diabetes', 'Diabetes'),
        ('Cardiac Care', 'Cardiac Care'),
        ('Asthma', 'Asthma'),
        ('Back Pain', 'Back Pain'),
    )

    patient_name=models.CharField(max_length=100)
    Age=models.PositiveIntegerField()
    Gender=models.CharField(max_length=100, choices=gender, default="Male")
    phone=models.IntegerField()
    Condition=models.CharField(max_length=100, choices=condition, default="Cardiac")
    Status=models.BooleanField(default=True)

    def __str__(self):
        return self.patient_name