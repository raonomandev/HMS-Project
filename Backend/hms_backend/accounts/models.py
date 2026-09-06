from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    role_choice=(
        ('admin', 'admin'),
        ('patient', 'patient'),
        ('Doctor', 'Doctor'),
        ('Receptionist', 'Receptionist')
    )
    email=models.EmailField(max_length=100, unique=True)
    role=models.CharField(max_length=100, choices=role_choice, default="patient")

    def __str__(self):
        return self.username
