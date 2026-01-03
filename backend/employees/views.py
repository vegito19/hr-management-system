"""
API views for Employee and User management
"""
from rest_framework import viewsets, status, filters, generics
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.auth import get_user_model
from django.db import models
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone

from .models import Employee
from .serializers import (
    UserSerializer, EmployeeSerializer, EmployeeBasicSerializer,
    RegisterSerializer, LoginSerializer, ChangePasswordSerializer,
    EmailVerificationSerializer
)
from .permissions import IsAdminUser, IsEmployeeOwnerOrManager

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    """API endpoint for user registration"""
    
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Send verification email
        self.send_verification_email(user)
        
        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            },
            'message': 'Registration successful. Please verify your email.'
        }, status=status.HTTP_201_CREATED)
    
    def send_verification_email(self, user):
        """Send email verification link"""
        verification_url = f"{settings.FRONTEND_URL}/verify-email/{user.email_verification_token}"
        
        subject = 'Verify your Dayflow account'
        message = f'''
        Hello {user.get_full_name()},
        
        Thank you for registering with Dayflow HRMS.
        
        Please verify your email address by clicking the link below:
        {verification_url}
        
        If you didn't create this account, please ignore this email.
        
        Best regards,
        Dayflow Team
        '''
        
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [user.email],
            fail_silently=True,
        )


class LoginView(generics.GenericAPIView):
    """API endpoint for user login"""
    
    serializer_class = LoginSerializer
    permission_classes = [AllowAny]
    
    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = serializer.validated_data['user']
        
        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        
        # Get employee profile if exists
        employee_data = None
        if hasattr(user, 'employee_profile'):
            employee_data = EmployeeBasicSerializer(user.employee_profile).data
        
        return Response({
            'user': UserSerializer(user).data,
            'employee': employee_data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            },
            'message': 'Login successful.'
        })


class VerifyEmailView(generics.GenericAPIView):
    """API endpoint for email verification"""
    
    serializer_class = EmailVerificationSerializer
    permission_classes = [AllowAny]
    
    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = self.get_serializer().context['user']
        user.verify_email()
        
        return Response({
            'message': 'Email verified successfully.'
        })


class ResendVerificationView(generics.GenericAPIView):
    """API endpoint to resend verification email"""
    
    permission_classes = [IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        user = request.user
        
        if user.is_email_verified:
            return Response({
                'message': 'Email is already verified.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Generate new token
        user.generate_verification_token()
        
        # Send verification email
        RegisterView().send_verification_email(user)
        
        return Response({
            'message': 'Verification email sent successfully.'
        })


class ChangePasswordView(generics.GenericAPIView):
    """API endpoint for changing password"""
    
    serializer_class = ChangePasswordSerializer
    permission_classes = [IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        return Response({
            'message': 'Password changed successfully.'
        })


class LogoutView(generics.GenericAPIView):
    """API endpoint for user logout"""
    
    permission_classes = [IsAuthenticated]
    
    def post(self, request, *args, **kwargs):
        try:
            refresh_token = request.data.get('refresh_token')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response({
                'message': 'Logout successful.'
            })
        except Exception:
            return Response({
                'message': 'Logout successful.'
            })


class UserViewSet(viewsets.ModelViewSet):
    """ViewSet for User management"""
    
    queryset = User.objects.all()
    serializer_class = UserSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['role', 'is_active', 'is_email_verified']
    search_fields = ['username', 'email', 'first_name', 'last_name']
    ordering_fields = ['created_at', 'username', 'email']
    ordering = ['-created_at']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'me']:
            return [IsAuthenticated()]
        elif self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminUser()]
        return [IsAuthenticated()]
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current user details"""
        serializer = self.get_serializer(request.user)
        
        # Include employee profile if exists
        response_data = serializer.data
        if hasattr(request.user, 'employee_profile'):
            response_data['employee'] = EmployeeBasicSerializer(
                request.user.employee_profile
            ).data
        
        return Response(response_data)
                {'detail': 'You do not have permission to perform this action.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')
        
        if not old_password or not new_password:
            return Response(
                {'detail': 'old_password and new_password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if not user.check_password(old_password):
            return Response(
                {'detail': 'Old password is incorrect.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user.set_password(new_password)
        user.save()
        
        return Response({'detail': 'Password changed successfully.'})


class EmployeeViewSet(viewsets.ModelViewSet):
    """ViewSet for Employee management"""
    
    queryset = Employee.objects.select_related('user', 'department', 'manager').all()
    serializer_class = EmployeeSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'employment_type', 'department', 'manager']
    search_fields = ['employee_id', 'user__first_name', 'user__last_name', 'user__email', 'position']
    ordering_fields = ['date_of_joining', 'employee_id']
    ordering = ['-date_of_joining']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        elif self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsHRUser()]
        return [IsAuthenticated()]
    
    def get_queryset(self):
        """Filter employees based on user role"""
        user = self.request.user
        queryset = super().get_queryset()
        
        # Admin and HR can see all employees
        if user.is_hr:
            return queryset
        
        # Managers can see their subordinates and themselves
        if user.is_manager and hasattr(user, 'employee_profile'):
            return queryset.filter(
                models.Q(manager=user.employee_profile) | 
                models.Q(user=user)
            )
        
        # Regular employees can only see themselves
        if hasattr(user, 'employee_profile'):
            return queryset.filter(user=user)
        
        return queryset.none()
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current employee profile"""
        try:
            employee = request.user.employee_profile
            serializer = self.get_serializer(employee)
            return Response(serializer.data)
        except Employee.DoesNotExist:
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=False, methods=['get'])
    def subordinates(self, request):
        """Get list of subordinates for managers"""
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        subordinates = Employee.objects.filter(
            manager=request.user.employee_profile
        ).select_related('user', 'department')
        
        serializer = EmployeeBasicSerializer(subordinates, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def activate(self, request, pk=None):
        """Activate an employee"""
        employee = self.get_object()
        employee.status = 'ACTIVE'
        employee.save()
        return Response({'detail': 'Employee activated successfully.'})
    
    @action(detail=True, methods=['post'])
    def deactivate(self, request, pk=None):
        """Deactivate an employee"""
        employee = self.get_object()
        employee.status = 'TERMINATED'
        employee.user.is_active = False
        employee.user.save()
        employee.save()
        return Response({'detail': 'Employee deactivated successfully.'})

