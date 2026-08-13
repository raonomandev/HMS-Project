from django.db import models

# Create your models here.

class DoctorModel(models.Model):
    gender=(
        ('Male', 'Male'),
        ('Female', 'Female'),
    )
    department=(
        ('Cardiology', 'Cardiology'),
        ('Dermatology', 'Dermatology'),
        ('Endocrinology', 'Endocrinology'),
        ('Neurology', 'Neurology'),
        ('Oncology', 'Oncology'),
        ('Anesthesiologists', 'Anesthesiologists'),
    )
    Doctor_Name=models.CharField(max_length=100)
    Age=models.PositiveIntegerField()
    Gender=models.CharField(max_length=100, choices=gender, default='Male')
    Department=models.CharField(max_length=100, choices=department, default="Cardiology")
    Experience=models.PositiveIntegerField()
    Phone=models.IntegerField()
    Status=models.BooleanField(default=True)

    def __str__(self):
        return self.Doctor_Name