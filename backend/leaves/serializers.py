"""
Serializers for Leave models
"""
from rest_framework import serializers
from django.utils import timezone
from datetime import datetime
from .models import LeaveType, LeaveRequest, LeaveBalance


class LeaveTypeSerializer(serializers.ModelSerializer):
    """Serializer for LeaveType model"""
    
    class Meta:
        model = LeaveType
        fields = [
            'id', 'name', 'code', 'description', 'max_days_per_year',
            'is_paid', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ApplyLeaveSerializer(serializers.ModelSerializer):
    """Serializer for applying leave (employee action)"""
    
    class Meta:
        model = LeaveRequest
        fields = [
            'leave_type', 'start_date', 'end_date', 'reason'
        ]
    
    def validate_start_date(self, value):
        """Prevent past dates"""
        if value < timezone.now().date():
            raise serializers.ValidationError('Cannot apply for leave in the past.')
        return value
    
    def validate(self, attrs):
        """Validate leave request data"""
        start_date = attrs.get('start_date')
        end_date = attrs.get('end_date')
        leave_type = attrs.get('leave_type')
        
        # Validate dates
        if start_date and end_date:
            if end_date < start_date:
                raise serializers.ValidationError({
                    'end_date': 'End date must be after start date.'
                })
            
            # Calculate total days
            total_days = (end_date - start_date).days + 1
            
            # Check if employee is set in context
            employee = self.context.get('employee')
            if employee:
                # Check for overlapping leaves
                overlapping = LeaveRequest.objects.filter(
                    employee=employee,
                    status='APPROVED',
                    start_date__lte=end_date,
                    end_date__gte=start_date
                )
                if self.instance:
                    overlapping = overlapping.exclude(pk=self.instance.pk)
                
                if overlapping.exists():
                    raise serializers.ValidationError({
                        'start_date': 'You already have approved leave during this period.'
                    })
                
                # Check leave balance
                year = start_date.year
                try:
                    balance = LeaveBalance.objects.get(
                        employee=employee,
                        leave_type=leave_type,
                        year=year
                    )
                    if balance.remaining < total_days:
                        raise serializers.ValidationError({
                            'total_days': f'Insufficient leave balance. Available: {balance.remaining} days.'
                        })
                except LeaveBalance.DoesNotExist:
                    # Check against max days if no balance record
                    if total_days > leave_type.max_days_per_year:
                        raise serializers.ValidationError({
                            'total_days': f'Cannot exceed {leave_type.max_days_per_year} days.'
                        })
        
        return attrs


class ApproveRejectLeaveSerializer(serializers.Serializer):
    """Serializer for approving/rejecting leave"""
    
    admin_comments = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=1000
    )
    rejection_reason = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=1000
    )


class CancelLeaveSerializer(serializers.Serializer):
    """Serializer for cancelling leave"""
    
    reason = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=500
    )


class LeaveRequestSerializer(serializers.ModelSerializer):
    """Serializer for LeaveRequest model"""
    
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_id_display = serializers.CharField(source='employee.employee_id', read_only=True)
    leave_type_name = serializers.CharField(source='leave_type.name', read_only=True)
    approved_by_name = serializers.CharField(source='approved_by.full_name', read_only=True)
    available_balance = serializers.SerializerMethodField()
    is_past = serializers.SerializerMethodField()
    can_cancel = serializers.SerializerMethodField()
    
    class Meta:
        model = LeaveRequest
        fields = [
            'id', 'employee', 'employee_name', 'employee_id_display',
            'leave_type', 'leave_type_name', 'start_date', 'end_date',
            'total_days', 'reason', 'status', 'approved_by', 'approved_by_name',
            'approval_date', 'rejection_reason', 'admin_comments',
            'created_at', 'updated_at', 'available_balance', 'is_past', 'can_cancel'
        ]
        read_only_fields = [
            'id', 'total_days', 'status', 'approved_by', 'approval_date',
            'rejection_reason', 'admin_comments', 'created_at', 'updated_at'
        ]
    
    def get_available_balance(self, obj):
        """Get available leave balance"""
        return obj.get_available_balance()
    
    def get_is_past(self, obj):
        """Check if leave is in the past"""
        return obj.end_date < timezone.now().date() if obj.end_date else False
    
    def get_can_cancel(self, obj):
        """Check if leave can be cancelled"""
        return obj.status in ['PENDING', 'APPROVED'] and not self.get_is_past(obj)


class LeaveBalanceSerializer(serializers.ModelSerializer):
    """Serializer for LeaveBalance model"""
    
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_id_display = serializers.CharField(source='employee.employee_id', read_only=True)
    leave_type_name = serializers.CharField(source='leave_type.name', read_only=True)
    leave_type_code = serializers.CharField(source='leave_type.code', read_only=True)
    is_paid = serializers.BooleanField(source='leave_type.is_paid', read_only=True)
    usage_percentage = serializers.SerializerMethodField()
    
    class Meta:
        model = LeaveBalance
        fields = [
            'id', 'employee', 'employee_name', 'employee_id_display',
            'leave_type', 'leave_type_name', 'leave_type_code', 'is_paid',
            'year', 'total_allocated', 'used', 'remaining',
            'usage_percentage', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'remaining', 'created_at', 'updated_at']
    
    def get_usage_percentage(self, obj):
        """Calculate percentage of leave used"""
        if obj.total_allocated == 0:
            return 0
        return round((obj.used / obj.total_allocated) * 100, 2)
