"""
API views for Leave management
"""
from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Sum, Count
from django.utils import timezone
from datetime import datetime

from .models import LeaveType, LeaveRequest, LeaveBalance
from .serializers import (
    LeaveTypeSerializer, LeaveRequestSerializer, LeaveBalanceSerializer,
    ApplyLeaveSerializer, ApproveRejectLeaveSerializer, CancelLeaveSerializer
)
from employees.permissions import IsAdminUser, IsEmployeeOwnerOrManager


class LeaveTypeViewSet(viewsets.ModelViewSet):
    """ViewSet for LeaveType management"""
    
    queryset = LeaveType.objects.all()
    serializer_class = LeaveTypeSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['is_paid', 'is_active']
    search_fields = ['name', 'code']
    ordering_fields = ['name', 'max_days_per_year']
    ordering = ['name']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        return [IsAdminUser()]


class LeaveRequestViewSet(viewsets.ModelViewSet):
    """ViewSet for LeaveRequest management"""
    
    queryset = LeaveRequest.objects.select_related(
        'employee__user', 'leave_type', 'approved_by__user'
    ).all()
    serializer_class = LeaveRequestSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['employee', 'leave_type', 'status', 'start_date']
    search_fields = ['employee__employee_id', 'employee__user__first_name', 'reason']
    ordering_fields = ['created_at', 'start_date', 'status']
    ordering = ['-created_at']
    
    def get_permissions(self):
        \"\"\"Set permissions based on action\"\"\"
        if self.action in ['list', 'retrieve', 'my_leaves', 'leave_summary']:
            return [IsAuthenticated()]
        elif self.action in ['apply_leave', 'cancel']:
            return [IsAuthenticated()]
        elif self.action in ['approve', 'reject', 'pending_approvals']:
            return [IsAdminUser()]
        elif self.action in ['create', 'update', 'destroy']:
            return [IsAdminUser()]
        return [IsAuthenticated()]
    
    def get_serializer_class(self):
        \"\"\"Return appropriate serializer based on action\"\"\"
        if self.action == 'apply_leave':
            return ApplyLeaveSerializer
        elif self.action in ['approve', 'reject']:
            return ApproveRejectLeaveSerializer
        elif self.action == 'cancel':
            return CancelLeaveSerializer
        return LeaveRequestSerializer
    
    def get_queryset(self):
        \"\"\"Filter leave requests based on user role\"\"\"
        user = self.request.user
        queryset = super().get_queryset()
        
        # Admin can see all leave requests
        if user.role == 'ADMIN':
            return queryset
        
        # Regular employees can only see their own leave requests
        if hasattr(user, 'employee_profile'):
            return queryset.filter(employee__user=user)
        
        return queryset.none()
    
    @action(detail=False, methods=['post'])
    def apply_leave(self, request):
        \"\"\"Apply for leave - Employee action\"\"\"
        # Validate employee profile exists
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        employee = request.user.employee_profile
        
        # Add employee to serializer context
        serializer = self.get_serializer(
            data=request.data,
            context={'employee': employee}
        )
        serializer.is_valid(raise_exception=True)
        
        # Create leave request
        leave_request = serializer.save(employee=employee, status='PENDING')
        
        return Response({
            'message': 'Leave request submitted successfully.',
            'leave_request': LeaveRequestSerializer(leave_request).data
        }, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        \"\"\"Approve a leave request - Admin action\"\"\"
        leave_request = self.get_object()
        
        # Validate current status
        if leave_request.status != 'PENDING':
            return Response(
                {
                    'detail': f'Cannot approve. Leave request is {leave_request.status}.',
                    'current_status': leave_request.status,
                    'allowed_transitions': LeaveRequest.STATUS_TRANSITIONS.get(leave_request.status, [])
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate against overlapping leaves
        if leave_request.has_overlapping_leaves():
            overlapping = leave_request.get_overlapping_leaves()
            return Response(
                {
                    'detail': 'Employee has overlapping approved leaves.',
                    'overlapping_leaves': LeaveRequestSerializer(overlapping, many=True).data
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate leave balance
        if not leave_request.has_sufficient_balance():
            available = leave_request.get_available_balance()
            return Response(
                {
                    'detail': 'Insufficient leave balance.',
                    'required_days': leave_request.total_days,
                    'available_days': available
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get admin comments from request
        serializer = ApproveRejectLeaveSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Update leave request
        leave_request.status = 'APPROVED'
        leave_request.admin_comments = serializer.validated_data.get('admin_comments', '')
        if hasattr(request.user, 'employee_profile'):
            leave_request.approved_by = request.user.employee_profile
        leave_request.approval_date = timezone.now()
        leave_request.save()
        
        # Update leave balance
        year = leave_request.start_date.year
        balance, created = LeaveBalance.objects.get_or_create(
            employee=leave_request.employee,
            leave_type=leave_request.leave_type,
            year=year,
            defaults={'total_allocated': leave_request.leave_type.max_days_per_year}
        )
        balance.used += leave_request.total_days
        balance.save()
        
        return Response({
            'message': 'Leave request approved successfully.',
            'leave_request': LeaveRequestSerializer(leave_request).data,
            'updated_balance': LeaveBalanceSerializer(balance).data
        })
    
    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        \"\"\"Reject a leave request - Admin action\"\"\"
        leave_request = self.get_object()
        
        # Validate current status
        if leave_request.status != 'PENDING':
            return Response(
                {
                    'detail': f'Cannot reject. Leave request is {leave_request.status}.',
                    'current_status': leave_request.status,
                    'allowed_transitions': LeaveRequest.STATUS_TRANSITIONS.get(leave_request.status, [])
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get rejection data
        serializer = ApproveRejectLeaveSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        rejection_reason = serializer.validated_data.get('rejection_reason', '')
        admin_comments = serializer.validated_data.get('admin_comments', '')
        
        # Validate rejection reason
        if not rejection_reason:
            return Response(
                {'detail': 'Rejection reason is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Update leave request
        leave_request.status = 'REJECTED'
        leave_request.rejection_reason = rejection_reason
        leave_request.admin_comments = admin_comments
        if hasattr(request.user, 'employee_profile'):
            leave_request.approved_by = request.user.employee_profile
        leave_request.approval_date = timezone.now()
        leave_request.save()
        
        return Response({
            'message': 'Leave request rejected.',
            'leave_request': LeaveRequestSerializer(leave_request).data
        })
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        \"\"\"Cancel a leave request - Employee/Admin action\"\"\"
        leave_request = self.get_object()
        
        # Check ownership (employee can only cancel own leaves)
        if not request.user.role == 'ADMIN':
            if not hasattr(request.user, 'employee_profile') or leave_request.employee != request.user.employee_profile:
                return Response(
                    {'detail': 'You can only cancel your own leave requests.'},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        # Validate current status
        if leave_request.status not in ['PENDING', 'APPROVED']:
            return Response(
                {
                    'detail': f'Cannot cancel. Leave request is {leave_request.status}.',
                    'current_status': leave_request.status
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if leave is in the past
        if leave_request.end_date < timezone.now().date():
            return Response(
                {'detail': 'Cannot cancel past leave requests.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get cancellation reason
        serializer = CancelLeaveSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # If leave was approved, restore balance
        if leave_request.status == 'APPROVED':
            year = leave_request.start_date.year
            try:
                balance = LeaveBalance.objects.get(
                    employee=leave_request.employee,
                    leave_type=leave_request.leave_type,
                    year=year
                )
                balance.used -= leave_request.total_days
                balance.save()
            except LeaveBalance.DoesNotExist:
                pass
        
        # Update leave request
        old_status = leave_request.status
        leave_request.status = 'CANCELLED'
        cancellation_reason = serializer.validated_data.get('reason', '')
        if cancellation_reason:
            leave_request.admin_comments = f\"Cancelled: {cancellation_reason}\"
        leave_request.save()
        
        return Response({
            'message': f'{old_status} leave request cancelled successfully.',
            'leave_request': LeaveRequestSerializer(leave_request).data
        })
    
    @action(detail=False, methods=['get'])
    def my_leaves(self, request):
        \"\"\"Get current employee's leave requests\"\"\"
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        queryset = LeaveRequest.objects.filter(
            employee=request.user.employee_profile
        ).select_related('leave_type', 'approved_by__user')
        
        # Filter by status if provided
        status_filter = request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter.upper())
        
        # Filter by year if provided
        year = request.query_params.get('year', None)
        if year:
            queryset = queryset.filter(start_date__year=year)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def pending_approvals(self, request):
        \"\"\"Get all pending leave requests - Admin only\"\"\"
        queryset = LeaveRequest.objects.filter(
            status='PENDING'
        ).select_related('employee__user', 'leave_type').order_by('created_at')
        
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'count': queryset.count(),
            'results': serializer.data
        })
    
    @action(detail=False, methods=['get'])
    def leave_summary(self, request):
        \"\"\"Get leave summary for current employee\"\"\"
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        employee = request.user.employee_profile
        current_year = timezone.now().year
        year = int(request.query_params.get('year', current_year))
        
        # Get leave requests for the year
        leave_requests = LeaveRequest.objects.filter(
            employee=employee,
            start_date__year=year
        ).values('status').annotate(
            count=Count('id'),
            total_days=Sum('total_days')
        )
        
        # Get leave balances
        balances = LeaveBalance.objects.filter(
            employee=employee,
            year=year
        ).select_related('leave_type')
        
        return Response({
            'year': year,
            'leave_requests_summary': leave_requests,
            'balances': LeaveBalanceSerializer(balances, many=True).data
        })
    
    @action(detail=False, methods=['get'])
    def team_leaves(self, request):
        \"\"\"Get team leave calendar - Admin only\"\"\"
        # Get date range from query params
        start_date = request.query_params.get('start_date', None)
        end_date = request.query_params.get('end_date', None)
        
        queryset = LeaveRequest.objects.filter(status='APPROVED')
        
        if start_date:
            queryset = queryset.filter(end_date__gte=start_date)
        if end_date:
            queryset = queryset.filter(start_date__lte=end_date)
        
        queryset = queryset.select_related('employee__user', 'leave_type').order_by('start_date')
        
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'count': queryset.count(),
            'results': serializer.data
        })


class LeaveBalanceViewSet(viewsets.ModelViewSet):
    \"\"\"ViewSet for LeaveBalance management\"\"\"
    
    queryset = LeaveBalance.objects.select_related('employee__user', 'leave_type').all()
    serializer_class = LeaveBalanceSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['employee', 'leave_type', 'year']
    ordering_fields = ['year', 'total_allocated', 'used', 'remaining']
    ordering = ['-year', 'leave_type__name']
    
    def get_permissions(self):
        \"\"\"Set permissions based on action\"\"\"
        if self.action in ['list', 'retrieve', 'my_balance']:
            return [IsAuthenticated()]
        return [IsAdminUser()]
    
    def get_queryset(self):
        \"\"\"Filter balances based on user role\"\"\"
        user = self.request.user
        queryset = super().get_queryset()
        
        # Admin can see all balances
        if user.role == 'ADMIN':
            return queryset
        
        # Regular employees can only see their own balances
        if hasattr(user, 'employee_profile'):
            return queryset.filter(employee__user=user)
        
        return queryset.none()
    
    @action(detail=False, methods=['get'])
    def my_balance(self, request):
        \"\"\"Get current employee's leave balances\"\"\"
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        employee = request.user.employee_profile
        current_year = timezone.now().year
        year = int(request.query_params.get('year', current_year))
        
        balances = LeaveBalance.objects.filter(
            employee=employee,
            year=year
        ).select_related('leave_type')
        
        return Response({
            'year': year,
            'balances': self.get_serializer(balances, many=True).data
        })
    
    @action(detail=False, methods=['post'])
    def allocate_annual_leaves(self, request):
        \"\"\"Allocate leaves for all employees for the year - Admin only\"\"\"
        year = int(request.query_params.get('year', timezone.now().year))
        
        # Get all active employees
        from employees.models import Employee
        employees = Employee.objects.filter(is_active=True)
        
        # Get all active leave types
        leave_types = LeaveType.objects.filter(is_active=True)
        
        created_count = 0
        updated_count = 0
        
        for employee in employees:
            for leave_type in leave_types:
                balance, created = LeaveBalance.objects.get_or_create(
                    employee=employee,
                    leave_type=leave_type,
                    year=year,
                    defaults={
                        'total_allocated': leave_type.max_days_per_year,
                        'used': 0
                    }
                )
                
                if created:
                    created_count += 1
                else:
                    # Update allocation if different
                    if balance.total_allocated != leave_type.max_days_per_year:
                        balance.total_allocated = leave_type.max_days_per_year
                        balance.save()
                        updated_count += 1
        
        return Response({
            'message': 'Annual leave allocation completed.',
            'year': year,
            'employees_count': employees.count(),
            'leave_types_count': leave_types.count(),
            'created': created_count,
            'updated': updated_count
        })
        """Approve a leave request"""
        leave_request = self.get_object()
        
        if leave_request.status != 'PENDING':
            return Response(
                {'detail': 'Only pending leave requests can be approved.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        leave_request.status = 'APPROVED'
        if hasattr(request.user, 'employee_profile'):
            leave_request.approved_by = request.user.employee_profile
        leave_request.approval_date = timezone.now()
        leave_request.save()
        
        # Update leave balance
        year = leave_request.start_date.year
        balance, created = LeaveBalance.objects.get_or_create(
            employee=leave_request.employee,
            leave_type=leave_request.leave_type,
            year=year,
            defaults={'total_allocated': leave_request.leave_type.max_days_per_year}
        )
        balance.used += leave_request.total_days
        balance.save()
        
        serializer = self.get_serializer(leave_request)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        """Reject a leave request"""
        leave_request = self.get_object()
        
        if leave_request.status != 'PENDING':
            return Response(
                {'detail': 'Only pending leave requests can be rejected.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        rejection_reason = request.data.get('rejection_reason', '')
        
        leave_request.status = 'REJECTED'
        leave_request.rejection_reason = rejection_reason
        if hasattr(request.user, 'employee_profile'):
            leave_request.approved_by = request.user.employee_profile
        leave_request.approval_date = timezone.now()
        leave_request.save()
        
        serializer = self.get_serializer(leave_request)
        return Response(serializer.data)


class LeaveBalanceViewSet(viewsets.ModelViewSet):
    """ViewSet for LeaveBalance management"""
    
    queryset = LeaveBalance.objects.select_related(
        'employee__user', 'leave_type'
    ).all()
    serializer_class = LeaveBalanceSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['employee', 'leave_type', 'year']
    search_fields = ['employee__employee_id', 'employee__user__first_name']
    ordering_fields = ['year', 'remaining']
    ordering = ['-year']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'my_balance']:
            return [IsAuthenticated()]
        return [IsHRUser()]
    
    @action(detail=False, methods=['get'])
    def my_balance(self, request):
        """Get current employee's leave balance"""
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        year = request.query_params.get('year', timezone.now().year)
        
        queryset = LeaveBalance.objects.filter(
            employee=request.user.employee_profile,
            year=year
        ).select_related('leave_type')
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
