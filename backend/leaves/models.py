"""
Leave management models for Dayflow HRMS
"""
from django.db import models
from django.core.exceptions import ValidationError


class LeaveType(models.Model):
    """Types of leaves available"""
    
    name = models.CharField(max_length=50, unique=True)
    code = models.CharField(max_length=10, unique=True)
    description = models.TextField(blank=True)
    max_days_per_year = models.IntegerField(
        default=12,
        help_text='Maximum days allowed per year'
    )
    is_paid = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['name']
        verbose_name = 'Leave Type'
        verbose_name_plural = 'Leave Types'
    
    def __str__(self):
        return f"{self.name} ({self.code})"


class LeaveRequest(models.Model):
    """Employee leave requests"""
    
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
        ('CANCELLED', 'Cancelled'),
    ]
    
    # Valid status transitions
    STATUS_TRANSITIONS = {
        'PENDING': ['APPROVED', 'REJECTED', 'CANCELLED'],
        'APPROVED': ['CANCELLED'],
        'REJECTED': [],
        'CANCELLED': [],
    }
    
    employee = models.ForeignKey(
        'employees.Employee',
        on_delete=models.CASCADE,
        related_name='leave_requests'
    )
    leave_type = models.ForeignKey(
        LeaveType,
        on_delete=models.PROTECT,
        related_name='requests'
    )
    start_date = models.DateField()
    end_date = models.DateField()
    total_days = models.IntegerField()
    reason = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='PENDING'
    )
    
    # Approval/Rejection fields
    approved_by = models.ForeignKey(
        'employees.Employee',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='approved_leaves'
    )
    approval_date = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True)
    admin_comments = models.TextField(
        blank=True,
        help_text='Additional comments from admin/manager'
    )
    
    # Audit fields
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Leave Request'
        verbose_name_plural = 'Leave Requests'
        indexes = [
            models.Index(fields=['employee', 'status']),
            models.Index(fields=['start_date', 'end_date']),
        ]
    
    def __str__(self):
        return f"{self.employee.employee_id} - {self.leave_type.name} ({self.start_date} to {self.end_date})"
    
    def clean(self):
        """Validate leave request data"""
        from django.utils import timezone
        
        # Validate dates
        if self.start_date and self.end_date:
            if self.end_date < self.start_date:
                raise ValidationError('End date must be after start date.')
            
            # Prevent past dates for new requests
            if not self.pk and self.start_date < timezone.now().date():
                raise ValidationError('Cannot apply for leave in the past.')
        
        # Validate status transitions
        if self.pk:
            old_instance = LeaveRequest.objects.get(pk=self.pk)
            if not self.can_transition_to(self.status, old_instance.status):
                raise ValidationError(
                    f'Invalid status transition from {old_instance.status} to {self.status}.'
                )
    
    def save(self, *args, **kwargs):
        """Calculate total days before saving"""
        if self.start_date and self.end_date:
            delta = self.end_date - self.start_date
            self.total_days = delta.days + 1
        
        super().save(*args, **kwargs)
    
    @classmethod
    def can_transition_to(cls, new_status, current_status):
        """Check if status transition is valid"""
        allowed_transitions = cls.STATUS_TRANSITIONS.get(current_status, [])
        return new_status in allowed_transitions or new_status == current_status
    
    def get_overlapping_leaves(self):
        """Get overlapping approved leaves for the same employee"""
        return LeaveRequest.objects.filter(
            employee=self.employee,
            status='APPROVED',
            start_date__lte=self.end_date,
            end_date__gte=self.start_date
        ).exclude(pk=self.pk)
    
    def has_overlapping_leaves(self):
        """Check if there are overlapping approved leaves"""
        return self.get_overlapping_leaves().exists()
    
    def get_available_balance(self):
        """Get available leave balance for this leave type and year"""
        year = self.start_date.year if self.start_date else None
        if not year:
            return None
        
        try:
            balance = LeaveBalance.objects.get(
                employee=self.employee,
                leave_type=self.leave_type,
                year=year
            )
            return balance.remaining
        except LeaveBalance.DoesNotExist:
            # Return max days if no balance record exists
            return self.leave_type.max_days_per_year
    
    def has_sufficient_balance(self):
        """Check if employee has sufficient leave balance"""
        available = self.get_available_balance()
        if available is None:
            return False
        return available >= self.total_days


class LeaveBalance(models.Model):
    """Track leave balance for employees"""
    
    employee = models.ForeignKey(
        'employees.Employee',
        on_delete=models.CASCADE,
        related_name='leave_balances'
    )
    leave_type = models.ForeignKey(
        LeaveType,
        on_delete=models.CASCADE,
        related_name='balances'
    )
    year = models.IntegerField()
    total_allocated = models.IntegerField()
    used = models.IntegerField(default=0)
    remaining = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-year']
        verbose_name = 'Leave Balance'
        verbose_name_plural = 'Leave Balances'
        unique_together = [['employee', 'leave_type', 'year']]
    
    def __str__(self):
        return f"{self.employee.employee_id} - {self.leave_type.name} {self.year}: {self.remaining}/{self.total_allocated}"
    
    def save(self, *args, **kwargs):
        self.remaining = self.total_allocated - self.used
        super().save(*args, **kwargs)
