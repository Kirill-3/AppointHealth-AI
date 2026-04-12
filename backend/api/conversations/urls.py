from django.urls import path
from . import views

urlpatterns = [
    path('', views.get_conversations, name='get_conversations'),
    path('<uuid:conversation_id>/load-messages/', views.get_conversation_messages, name='get_conversation_messages'),
    path('<uuid:conversation_id>/', views.update_conversation, name='update_conversation'),
    path('<uuid:conversation_id>/patient/', views.update_patient_details, name='update_patient_details'),
    path('conversation-stars/', views.conversation_stars_list),
    path('conversation-stars/<uuid:conversation_id>/', views.conversation_star_detail),
    path('<uuid:conversation_id>/send-message/', views.send_conversation_message, name='send_conversation_message'),
]
