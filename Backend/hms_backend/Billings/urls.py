from django.urls import path
from . import views

urlpatterns=[
    path('api/bill', views.BillingView.as_view()),
]