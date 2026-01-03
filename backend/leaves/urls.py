"""
URL configuration for leaves app
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import LeaveTypeViewSet, LeaveRequestViewSet, LeaveBalanceViewSet

router = DefaultRouter()
router.register(r'types', LeaveTypeViewSet, basename='leavetype')
router.register(r'requests', LeaveRequestViewSet, basename='leaverequest')
router.register(r'balances', LeaveBalanceViewSet, basename='leavebalance')

urlpatterns = [
    path('', include(router.urls)),
]
