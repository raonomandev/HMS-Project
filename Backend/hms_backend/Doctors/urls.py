from django.urls import path
from . import views

urlpatterns=[
    path('api/doctor/', views.DoctorView.as_view()),
    path('api/doctor/<int:pk>/', views.DoctorGetView.as_view()),
]