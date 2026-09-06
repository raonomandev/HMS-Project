from django.db import models
from accounts.models import User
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
    Status=(
        ('Critical', 'Critical'),
        ('Recovered', 'Recovered'),
        ('Active', 'Active'),
    )
    user=models.OneToOneField(User, on_delete=models.CASCADE, null=True, blank=True)
    name=models.CharField(max_length=100)
    age=models.PositiveIntegerField()
    gender=models.CharField(max_length=100, choices=gender, default="Male")
    email=models.EmailField(max_length=100)
    phone=models.IntegerField()
    Condition=models.CharField(max_length=100, choices=condition, default="Migraine")
    status=models.CharField(max_length=100, choices=Status, default="Active")

    def __str__(self):
        return self.name