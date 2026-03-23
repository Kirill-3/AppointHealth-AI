from django.urls import path
from . import views

urlpatterns = [
    path('', views.get_conversations, name='get_conversations'),
     path('<uuid:conversation_id>/messages/', views.get_conversation_messages, name='get_conversation_messages'),
]