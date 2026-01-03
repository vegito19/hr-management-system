"""
Serializers for Attendance models
"""
from rest_framework import serializers
from django.utils import timezone
from datetime import datetime
from .models import Attendance


class AttendanceSerializer(serializers.ModelSerializer):
    """Serializer for Attendance model"""
    
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_id_display = serializers.CharField(source='employee.employee_id', read_only=True)
    
    class Meta:
        model = Attendance
        fields = [
            'id', 'employee', 'employee_name', 'employee_id_display', 'date',
            'check_in', 'check_out', 'status', 'work_hours', 'overtime_hours',
            'is_late', 'notes', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'work_hours', 'overtime_hours', 'is_late', 'status', 'created_at', 'updated_at']
    
    def validate_date(self, value):
        """Prevent future dates"""
        if value > timezone.now().date():
            raise serializers.ValidationError('Cannot create attendance for future dates.')
        return value
    
    def validate(self, attrs):
        """Validate attendance data"""
        if attrs.get('check_in') and attrs.get('check_out'):
            # Allow overnight shifts, but validate they're not the same
            if attrs['check_out'] == attrs['check_in']:
                raise serializers.ValidationError({
                    'check_out': 'Check-out time must be different from check-in time.'
                })
        
        # Check for duplicate entry
        if not self.instance:  # Only on creation
            employee = attrs.get('employee')
            date = attrs.get('date')
            if employee and date:
                if Attendance.objects.filter(employee=employee, date=date).exists():
                    raise serializers.ValidationError({
                        'date': 'Attendance record already exists for this date.'
                    })
        
        return attrs


class AttendanceSummarySerializer(serializers.Serializer):
    """Serializer for attendance summary statistics"""
    
    total_days = serializers.IntegerField()
    total_hours = serializers.DecimalField(max_digits=6, decimal_places=2, default=0)
    total_overtime = serializers.DecimalField(max_digits=6, decimal_places=2, default=0)
    present_days = serializers.IntegerField(default=0)
    absent_days = serializers.IntegerField(default=0)
    half_days = serializers.IntegerField(default=0)
    late_days = serializers.IntegerField(default=0)
    on_leave_days = serializers.IntegerField(default=0)
    average_hours_per_day = serializers.SerializerMethodField()
    
    def get_average_hours_per_day(self, obj):
        """Calculate average hours per day"""
        if obj.get('total_days', 0) > 0 and obj.get('total_hours'):
            return round(float(obj['total_hours']) / obj['total_days'], 2)
        return 0


class CheckInSerializer(serializers.Serializer):
    """Serializer for check-in request"""
    
    notes = serializers.CharField(required=False, allow_blank=True, max_length=500)


class CheckOutSerializer(serializers.Serializer):
    """Serializer for check-out request"""
    
    notes = serializers.CharField(required=False, allow_blank=True, max_length=500)
