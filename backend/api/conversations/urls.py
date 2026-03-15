from django.urls import path
from . import views

urlpatterns = [
    path('', views.get_conversations, name='get_conversations'),
]