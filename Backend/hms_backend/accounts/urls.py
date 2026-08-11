from django.urls import path
from . import views

urlpatterns=[
    path('api/user/', views.PermissionView.as_view()),
    path('api/user/<int:pk>/', views.UserGetView.as_view()),
]