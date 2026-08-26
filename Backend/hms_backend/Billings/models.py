from django.db import models
from Patients.models import PatientModel
from Doctors.models import DoctorModel
from Prescriptions.models import PrescriptionModel
from django.utils import timezone
# Create your models here.

class BillingModel(models.Model):
    Status=(
        ('Pending', 'Pending'),
        ('paid', 'Paid'),
        ('Reference', 'Reference'),
    )
    invoice_num=models.CharField(max_length=100, unique=True, editable=False)
    patient=models.ForeignKey(PatientModel, on_delete=models.CASCADE)
    docotr=models.ForeignKey(DoctorModel, on_delete=models.CASCADE)
    prescription=models.ForeignKey(PrescriptionModel, on_delete=models.CASCADE)
    Bill=models.PositiveIntegerField()
    status=models.CharField(max_length=100, choices=Status, default='Pending')

    def save(self, *args, **kwargs):
        if not self.invoice_num:
            last_bill = BillingModel.objects.order_by("-id").first()
            next_number = (last_bill.id + 1) if last_bill else 1
            self.invoice_num = f"INV-{next_number:05d}"

        super().save(*args, **kwargs)
        
    def __str__(self):
        return self.patient.patient_name