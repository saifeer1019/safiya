from django.urls import path

from .chat_views import claim_customer_sessions_view, customer_sessions_view, get_session, session_messages, sessions_view
from .lead_views import lead_detail_view, leads_view
from .views import ListingDetailView, ListingListView

urlpatterns = [
    path("listings/", ListingListView.as_view(), name="listing-list"),
    path("listings/<int:pk>/", ListingDetailView.as_view(), name="listing-detail"),
    path("crm/leads/", leads_view, name="crm-leads"),
    path("crm/leads/<int:lead_id>/", lead_detail_view, name="crm-lead-detail"),
    path("chat/sessions/", sessions_view, name="chat-sessions"),
    path("chat/customer/sessions/", customer_sessions_view, name="chat-customer-sessions"),
    path("chat/customer/claim/", claim_customer_sessions_view, name="chat-customer-claim"),
    path("chat/sessions/<uuid:session_id>/", get_session, name="chat-get-session"),
    path("chat/sessions/<uuid:session_id>/messages/", session_messages, name="chat-messages"),
]
