"""
URL configuration for campusfix project.
"""
from django.urls import path, include

urlpatterns = [
    path('', include('issues.urls')),
]
