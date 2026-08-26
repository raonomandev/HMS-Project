from .models import BillingModel
from rest_framework import serializers
from uuid import uuid4


class BillingSerializer(serializers.ModelSerializer):
    # invoice_num=f"INV-{uuid4().hex[:8].upper()}"
    class Meta:
        model=BillingModel
        fields='__all__'

        def create(self,Validated_data):
            Validated_data["invoice_num"] = f"INV-{uuid4().hex[:8].upper()}"
            return super().Create(Validated_data)
        