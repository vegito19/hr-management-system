"""
Payroll management models for Dayflow HRMS
"""
from django.db import models
from django.core.validators import MinValueValidator
from decimal import Decimal


class Payroll(models.Model):
    """Monthly payroll records for employees"""
    
    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('PROCESSED', 'Processed'),
        ('PAID', 'Paid'),
        ('CANCELLED', 'Cancelled'),
    ]
    
    employee = models.ForeignKey(
        'employees.Employee',
        on_delete=models.CASCADE,
        related_name='payrolls'
    )
    month = models.IntegerField(
        validators=[MinValueValidator(1)],
        help_text='Month (1-12)'
    )
    year = models.IntegerField(
        validators=[MinValueValidator(2000)]
    )
    
    # Earnings
    basic_salary = models.DecimalField(max_digits=10, decimal_places=2)
    allowances = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00'),
        help_text='HRA, Transport, etc.'
    )
    bonus = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00')
    )
    overtime_pay = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00')
    )
    
    # Deductions
    tax = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00')
    )
    insurance = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00')
    )
    provident_fund = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00')
    )
    other_deductions = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00')
    )
    
    # Calculated fields
    gross_salary = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        editable=False
    )
    total_deductions = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        editable=False
    )
    net_salary = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        editable=False
    )
    
    # Attendance-based calculations
    working_days = models.IntegerField(default=0)
    days_present = models.IntegerField(default=0)
    days_absent = models.IntegerField(default=0)
    
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='DRAFT'
    )
    payment_date = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-year', '-month']
        verbose_name = 'Payroll'
        verbose_name_plural = 'Payroll Records'
        unique_together = [['employee', 'month', 'year']]
        indexes = [
            models.Index(fields=['employee', 'year', 'month']),
            models.Index(fields=['status']),
        ]
    
    def __str__(self):
        return f"{self.employee.employee_id} - {self.month}/{self.year}"
    
    def save(self, *args, **kwargs):
        # Calculate gross salary
        self.gross_salary = (
            self.basic_salary + 
            self.allowances + 
            self.bonus + 
            self.overtime_pay
        )
        
        # Calculate total deductions
        self.total_deductions = (
            self.tax + 
            self.insurance + 
            self.provident_fund + 
            self.other_deductions
        )
        
        # Calculate net salary
        self.net_salary = self.gross_salary - self.total_deductions
        
        super().save(*args, **kwargs)
