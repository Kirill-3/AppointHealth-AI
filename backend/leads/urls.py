from django.urls import path
from . import views

urlpatterns = [
    path('signup/',          views.signup,      name='lead-signup'),   # POST — public
    path('',                 views.lead_list,   name='lead-list'),     # GET  — staff only
    path('<uuid:lead_id>/',  views.lead_detail, name='lead-detail'),   # GET/PATCH/DELETE — staff only
]