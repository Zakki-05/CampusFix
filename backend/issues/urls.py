from django.urls import path, re_path
from . import views

urlpatterns = [
    path('', views.api_root, name='api_root'),
    path('auth/login', views.auth_login, name='auth_login'),
    re_path(r'^issues/?$', views.issues_list_create, name='issues_list_create'),
    re_path(r'^issues/(?P<issue_id>\d+)/?$', views.issue_detail, name='issue_detail'),
]
