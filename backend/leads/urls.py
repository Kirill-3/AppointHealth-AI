from django.urls import path
from . import views

urlpatterns = [
    path('signup/', views.signup,      name='lead-signup'),   # POST — public
    path('', views.lead_list,   name='lead-list'),     # GET  — staff only
]