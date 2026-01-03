"""
API views for Appraisal management
"""
from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q
from django.utils import timezone

from .models import AppraisalCycle, Appraisal, AppraisalGoal
from .serializers import AppraisalCycleSerializer, AppraisalSerializer, AppraisalGoalSerializer
from employees.permissions import IsHRUser, IsEmployeeOwnerOrManager


class AppraisalCycleViewSet(viewsets.ModelViewSet):
    """ViewSet for AppraisalCycle management"""
    
    queryset = AppraisalCycle.objects.all()
    serializer_class = AppraisalCycleSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['is_active']
    search_fields = ['name', 'description']
    ordering_fields = ['start_date', 'end_date']
    ordering = ['-start_date']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        return [IsHRUser()]


class AppraisalViewSet(viewsets.ModelViewSet):
    """ViewSet for Appraisal management"""
    
    queryset = Appraisal.objects.select_related(
        'employee__user', 'cycle', 'reviewer__user'
    ).prefetch_related('goals').all()
    serializer_class = AppraisalSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['employee', 'cycle', 'status', 'final_rating']
    search_fields = ['employee__employee_id', 'employee__user__first_name', 'employee__user__last_name']
    ordering_fields = ['created_at', 'final_rating']
    ordering = ['-created_at']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'my_appraisals']:
            return [IsAuthenticated()]
        elif self.action in ['create', 'update', 'partial_update']:
            return [IsEmployeeOwnerOrManager()]
        return [IsAuthenticated()]
    
    def get_queryset(self):
        """Filter appraisals based on user role"""
        user = self.request.user
        queryset = super().get_queryset()
        
        # Admin and HR can see all appraisals
        if user.is_hr:
            return queryset
        
        # Managers can see their subordinates' appraisals and their own
        if user.is_manager and hasattr(user, 'employee_profile'):
            return queryset.filter(
                Q(employee__manager=user.employee_profile) |
                Q(employee__user=user) |
                Q(reviewer=user.employee_profile)
            )
        
        # Regular employees can only see their own appraisals
        if hasattr(user, 'employee_profile'):
            return queryset.filter(employee__user=user)
        
        return queryset.none()
    
    @action(detail=False, methods=['get'])
    def my_appraisals(self, request):
        """Get current employee's appraisals"""
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        queryset = Appraisal.objects.filter(
            employee=request.user.employee_profile
        ).select_related('cycle', 'reviewer__user').prefetch_related('goals')
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def submit(self, request, pk=None):
        """Submit appraisal for review"""
        appraisal = self.get_object()
        
        if appraisal.status != 'DRAFT':
            return Response(
                {'detail': 'Only draft appraisals can be submitted.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        appraisal.status = 'SUBMITTED'
        appraisal.submitted_date = timezone.now()
        appraisal.save()
        
        serializer = self.get_serializer(appraisal)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def review(self, request, pk=None):
        """Mark appraisal as reviewed"""
        appraisal = self.get_object()
        
        if appraisal.status != 'SUBMITTED':
            return Response(
                {'detail': 'Only submitted appraisals can be reviewed.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        appraisal.status = 'REVIEWED'
        appraisal.reviewed_date = timezone.now()
        if hasattr(request.user, 'employee_profile'):
            appraisal.reviewer = request.user.employee_profile
        appraisal.save()
        
        serializer = self.get_serializer(appraisal)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """Complete appraisal"""
        appraisal = self.get_object()
        
        if appraisal.status != 'REVIEWED':
            return Response(
                {'detail': 'Only reviewed appraisals can be completed.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        appraisal.status = 'COMPLETED'
        appraisal.completed_date = timezone.now()
        appraisal.save()
        
        serializer = self.get_serializer(appraisal)
        return Response(serializer.data)


class AppraisalGoalViewSet(viewsets.ModelViewSet):
    """ViewSet for AppraisalGoal management"""
    
    queryset = AppraisalGoal.objects.select_related('appraisal__employee__user').all()
    serializer_class = AppraisalGoalSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['appraisal', 'status']
    search_fields = ['title', 'description']
    ordering_fields = ['target_date', 'achievement_percentage']
    ordering = ['target_date']
    
    def get_permissions(self):
        return [IsAuthenticated()]
