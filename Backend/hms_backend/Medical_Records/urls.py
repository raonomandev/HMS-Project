from django.urls import path
from . import views

urlpatterns=[
    path('api/record', views.Medical_Record_View.as_view()),
    path('api/record/<int:pk>/', views.Medical_Record_Get.as_view())
]