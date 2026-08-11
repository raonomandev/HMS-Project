from django.db import models
from django.db.models.enums import Choices
# from django.contrib.auth.models import User    
# Create your models here.
class Permissionmodel(models.Model):
    role_choice=(
        ('admin', 'admin'),
        ('patient', 'patient'),
        ('Doctor', 'Doctor'),
        ('Receptionist', 'Receptionist')
    )
    first_name=models.CharField(max_length=100)
    Last_name=models.CharField(max_length=100)
    email=models.EmailField()
    password=models.CharField(max_length=20, unique=True)
    role=models.CharField(max_length=20,choices=role_choice, default='patient')
    phone=models.IntegerField()
    is_active=models.BooleanField(default=True)
    created_at=models.DateTimeField(auto_now_add=True)
    updated_at=models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.first_name
