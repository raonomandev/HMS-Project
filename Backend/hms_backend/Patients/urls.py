from django.urls import path
from . import views

urlpatterns=[
    path('api/patient/', views.PatientView.as_view()),
    path('api/patient/<int:pk>/', views.PatientGetView.as_view()),
]