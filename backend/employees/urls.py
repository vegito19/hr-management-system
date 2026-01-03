"""
URL configuration for employees app
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet, EmployeeViewSet,
    RegisterView, LoginView, LogoutView,
    VerifyEmailView, ResendVerificationView,
    ChangePasswordView
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'', EmployeeViewSet, basename='employee')

urlpatterns = [
    # Authentication endpoints
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),
    path('auth/verify-email/', VerifyEmailView.as_view(), name='verify-email'),
    path('auth/resend-verification/', ResendVerificationView.as_view(), name='resend-verification'),
    path('auth/change-password/', ChangePasswordView.as_view(), name='change-password'),
    
    # Router URLs
    path('', include(router.urls)),
]
