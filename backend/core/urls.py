"""
URL configuration for core project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from api.views import register, login, session_check, logout, account_details

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/conversations/', include('api.conversations.urls')),
    path('api/analytics/', include('api.analytics.sentiment_analysis.urls')),
    path('api/analytics/general/', include('api.analytics.general.urls')),
    path('api/register/', register, name='register'),
    path('api/clinic-info/', include('clinic_info.urls')),
    path('api/login/', login, name='login'),
    path('api/session/', session_check, name='session_check'),
    path('api/logout/', logout, name='logout'),
    path('api/account/', account_details, name='account_details'),
    path('api/leads/', include('leads.urls')),
    path("api/appointments/", include("api.appointments.urls")),
]