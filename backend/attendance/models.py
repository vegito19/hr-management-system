"""
Attendance tracking models for Dayflow HRMS
"""
from django.db import models
from django.core.exceptions import ValidationError
from datetime import datetime, time


class Attendance(models.Model):
    """Daily attendance records for employees"""
    
    STATUS_CHOICES = [
        ('PRESENT', 'Present'),
        ('ABSENT', 'Absent'),
        ('HALF_DAY', 'Half Day'),
        ('LATE', 'Late'),
        ('ON_LEAVE', 'On Leave'),
    ]
    
    # Standard work timings
    STANDARD_WORK_HOURS = 8
    HALF_DAY_THRESHOLD = 4
    LATE_THRESHOLD_MINUTES = 15  # 15 minutes grace period
    STANDARD_CHECK_IN_TIME = time(9, 0)  # 9:00 AM
    
    employee = models.ForeignKey(
        'employees.Employee',
        on_delete=models.CASCADE,
        related_name='attendances'
    )
    date = models.DateField()
    check_in = models.TimeField(null=True, blank=True)
    check_out = models.TimeField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='PRESENT'
    )
    work_hours = models.DecimalField(
        max_digits=4,
        decimal_places=2,
        null=True,
        blank=True,
        help_text='Total hours worked'
    )
    overtime_hours = models.DecimalField(
        max_digits=4,
        decimal_places=2,
        default=0.00,
        help_text='Overtime hours (beyond 8 hours)'
    )
    is_late = models.BooleanField(
        default=False,
        help_text='Checked in late (after 9:15 AM)'
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-date']
        verbose_name = 'Attendance'
        verbose_name_plural = 'Attendance Records'
        unique_together = [['employee', 'date']]
        indexes = [
            models.Index(fields=['employee', 'date']),
            models.Index(fields=['date']),
            models.Index(fields=['status']),
        ]
    
    def __str__(self):
        return f"{self.employee.employee_id} - {self.date} ({self.status})"
    
    def clean(self):
        """Validate attendance data"""
        if self.check_in and self.check_out:
            if self.check_out <= self.check_in:
                raise ValidationError('Check-out time must be after check-in time.')
        
        # Prevent future dates
        from django.utils import timezone
        if self.date > timezone.now().date():
            raise ValidationError('Cannot create attendance for future dates.')
    
    def calculate_work_hours(self):
        """Calculate total work hours"""
        if self.check_in and self.check_out:
            check_in_datetime = datetime.combine(self.date, self.check_in)
            check_out_datetime = datetime.combine(self.date, self.check_out)
            
            # Handle overnight shifts (check_out on next day)
            if self.check_out < self.check_in:
                from datetime import timedelta
                check_out_datetime += timedelta(days=1)
            
            duration = check_out_datetime - check_in_datetime
            hours = round(duration.total_seconds() / 3600, 2)
            return hours
        return 0
    
    def check_if_late(self):
        """Check if employee is late"""
        if not self.check_in:
            return False
        
        # Calculate late threshold (9:00 AM + 15 minutes)
        late_threshold = datetime.combine(
            self.date,
            self.STANDARD_CHECK_IN_TIME
        )
        from datetime import timedelta
        late_threshold += timedelta(minutes=self.LATE_THRESHOLD_MINUTES)
        
        check_in_datetime = datetime.combine(self.date, self.check_in)
        return check_in_datetime > late_threshold
    
    def determine_status(self):
        """Auto-determine status based on work hours and timing"""
        if not self.check_in:
            return 'ABSENT'
        
        if not self.check_out:
            # If only checked in, mark as PRESENT temporarily
            return 'LATE' if self.is_late else 'PRESENT'
        
        # Calculate work hours
        hours = self.calculate_work_hours()
        
        # Determine status based on hours worked
        if hours >= self.STANDARD_WORK_HOURS:
            return 'LATE' if self.is_late else 'PRESENT'
        elif hours >= self.HALF_DAY_THRESHOLD:
            return 'HALF_DAY'
        else:
            return 'ABSENT'
    
    def save(self, *args, **kwargs):
        """Calculate work hours, overtime, and auto-determine status"""
        # Calculate work hours
        self.work_hours = self.calculate_work_hours()
        
        # Check if late
        self.is_late = self.check_if_late()
        
        # Calculate overtime (hours beyond standard 8 hours)
        if self.work_hours > self.STANDARD_WORK_HOURS:
            self.overtime_hours = round(self.work_hours - self.STANDARD_WORK_HOURS, 2)
        else:
            self.overtime_hours = 0.00
        
        # Auto-determine status if not ON_LEAVE
        if self.status != 'ON_LEAVE':
            self.status = self.determine_status()
        
        super().save(*args, **kwargs)
    
    @classmethod
    def get_daily_summary(cls, employee, date):
        """Get attendance summary for a specific day"""
        try:
            return cls.objects.get(employee=employee, date=date)
        except cls.DoesNotExist:
            return None
    
    @classmethod
    def get_weekly_summary(cls, employee, start_date, end_date):
        """Get weekly attendance summary"""
        from django.db.models import Sum, Count, Q
        
        records = cls.objects.filter(
            employee=employee,
            date__gte=start_date,
            date__lte=end_date
        )
        
        summary = records.aggregate(
            total_days=Count('id'),
            total_hours=Sum('work_hours'),
            total_overtime=Sum('overtime_hours'),
            present_days=Count('id', filter=Q(status='PRESENT')),
            absent_days=Count('id', filter=Q(status='ABSENT')),
            half_days=Count('id', filter=Q(status='HALF_DAY')),
            late_days=Count('id', filter=Q(is_late=True)),
            on_leave_days=Count('id', filter=Q(status='ON_LEAVE'))
        )
        
        return summary
    
    @classmethod
    def get_monthly_summary(cls, employee, year, month):
        """Get monthly attendance summary"""
        from django.db.models import Sum, Count, Q
        
        records = cls.objects.filter(
            employee=employee,
            date__year=year,
            date__month=month
        )
        
        summary = records.aggregate(
            total_days=Count('id'),
            total_hours=Sum('work_hours'),
            total_overtime=Sum('overtime_hours'),
            present_days=Count('id', filter=Q(status='PRESENT')),
            absent_days=Count('id', filter=Q(status='ABSENT')),
            half_days=Count('id', filter=Q(status='HALF_DAY')),
            late_days=Count('id', filter=Q(is_late=True)),
            on_leave_days=Count('id', filter=Q(status='ON_LEAVE'))
        )
        
        return summary
