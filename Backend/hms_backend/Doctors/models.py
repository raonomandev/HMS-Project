from django.db import models

# Create your models here.

class DoctorModel(models.Model):
    status=(
        ('Available', 'Available'),
        ('On Leave', 'On Leave'),
        ('In Surgery', 'In Surgery'),
    )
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
    Department=models.CharField(max_length=100, choices=department, default='Cardiology')
    Experience=models.PositiveIntegerField()
    Phone=models.PositiveIntegerField(null=False)
    Status=models.CharField(max_length=100, choices=status, default='Availble   ')

    def __str__(self):
        return self.Doctor_Name