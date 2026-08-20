from django.urls import path
from . import views

urlpatterns=[
    path('api/appoinment', views.AppoinmentView.as_view()),
    path('api/appoinment/<int:pk>/', views.AppoinmentGetView.as_view()),
]