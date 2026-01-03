"""
Serializers for Payroll management
"""
from rest_framework import serializers
from django.db.models import Sum
from decimal import Decimal

from .models import Payroll, Deduction
from employees.models import Employee


class DeductionSerializer(serializers.ModelSerializer):
    """Serializer for Deduction model"""
    
    class Meta:
        model = Deduction
        fields = [
            'id', 'name', 'description', 'amount', 
            'deduction_type', 'is_active', 'created_at'
        ]
        read_only_fields = ['created_at']


class SalaryBreakdownSerializer(serializers.Serializer):
    """Serializer for detailed salary breakdown"""
    
    # Earnings
    basic_salary = serializers.DecimalField(max_digits=10, decimal_places=2)
    allowances = serializers.DecimalField(max_digits=10, decimal_places=2)
    bonuses = serializers.DecimalField(max_digits=10, decimal_places=2)
    gross_salary = serializers.DecimalField(max_digits=10, decimal_places=2)
    
    # Deductions
    total_deductions = serializers.DecimalField(max_digits=10, decimal_places=2)
    deduction_details = serializers.ListField(
        child=serializers.DictField(),
        required=False
    )
    
    # Net salary
    net_salary = serializers.DecimalField(max_digits=10, decimal_places=2)
    
    # Percentages
    deduction_percentage = serializers.DecimalField(
        max_digits=5, decimal_places=2, required=False
    )
    net_percentage = serializers.DecimalField(
        max_digits=5, decimal_places=2, required=False
    )


class PayrollSerializer(serializers.ModelSerializer):
    """Serializer for Payroll model with salary breakdown"""
    
    employee_id = serializers.CharField(source='employee.employee_id', read_only=True)
    employee_name = serializers.CharField(
        source='employee.user.get_full_name', read_only=True
    )
    department_name = serializers.CharField(
        source='employee.department.name', read_only=True, allow_null=True
    )
    
    # Salary breakdown as nested serializer
    salary_breakdown = serializers.SerializerMethodField()
    
    # Status display
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    # Computed fields
    days_until_payment = serializers.SerializerMethodField()
    is_paid = serializers.SerializerMethodField()
    can_edit = serializers.SerializerMethodField()
    
    class Meta:
        model = Payroll
        fields = [
            'id', 'employee', 'employee_id', 'employee_name', 'department_name',
            'month', 'year', 'basic_salary', 'allowances', 'bonuses',
            'deductions', 'gross_salary', 'net_salary',
            'payment_date', 'status', 'status_display',
            'salary_breakdown', 'days_until_payment', 'is_paid', 'can_edit',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['gross_salary', 'net_salary', 'created_at', 'updated_at']
    
    def get_salary_breakdown(self, obj):
        """Calculate detailed salary breakdown"""
        # Calculate deduction percentage
        deduction_percentage = Decimal('0.00')
        if obj.gross_salary > 0:
            deduction_percentage = (obj.deductions / obj.gross_salary) * 100
        
        # Calculate net percentage
        net_percentage = Decimal('0.00')
        if obj.gross_salary > 0:
            net_percentage = (obj.net_salary / obj.gross_salary) * 100
        
        # Get active deductions details
        active_deductions = Deduction.objects.filter(is_active=True)
        deduction_details = []
        
        for deduction in active_deductions:
            if deduction.deduction_type == 'FIXED':
                amount = deduction.amount
            else:  # PERCENTAGE
                amount = (obj.gross_salary * deduction.amount) / 100
            
            deduction_details.append({
                'name': deduction.name,
                'type': deduction.deduction_type,
                'rate': str(deduction.amount),
                'amount': str(amount.quantize(Decimal('0.01')))
            })
        
        return {
            'basic_salary': str(obj.basic_salary),
            'allowances': str(obj.allowances),
            'bonuses': str(obj.bonuses),
            'gross_salary': str(obj.gross_salary),
            'total_deductions': str(obj.deductions),
            'deduction_details': deduction_details,
            'net_salary': str(obj.net_salary),
            'deduction_percentage': str(deduction_percentage.quantize(Decimal('0.01'))),
            'net_percentage': str(net_percentage.quantize(Decimal('0.01')))
        }
    
    def get_days_until_payment(self, obj):
        """Calculate days until payment"""
        if not obj.payment_date:
            return None
        
        from django.utils import timezone
        today = timezone.now().date()
        
        if obj.payment_date < today:
            return 0  # Payment date passed
        
        delta = obj.payment_date - today
        return delta.days
    
    def get_is_paid(self, obj):
        """Check if payroll is paid"""
        return obj.status == 'PAID'
    
    def get_can_edit(self, obj):
        """Check if payroll can be edited"""
        # Only DRAFT status payrolls can be edited
        return obj.status == 'DRAFT'


class PayrollCreateUpdateSerializer(serializers.ModelSerializer):
    """Serializer for creating/updating Payroll - Admin only"""
    
    class Meta:
        model = Payroll
        fields = [
            'id', 'employee', 'month', 'year',
            'basic_salary', 'allowances', 'bonuses', 'deductions',
            'payment_date', 'status'
        ]
    
    def validate(self, attrs):
        """Validate payroll data"""
        employee = attrs.get('employee')
        month = attrs.get('month')
        year = attrs.get('year')
        
        # Check for duplicate payroll for same employee, month, year
        if self.instance:
            # Update - exclude current instance
            existing = Payroll.objects.filter(
                employee=employee,
                month=month,
                year=year
            ).exclude(pk=self.instance.pk)
        else:
            # Create - check if exists
            existing = Payroll.objects.filter(
                employee=employee,
                month=month,
                year=year
            )
        
        if existing.exists():
            raise serializers.ValidationError(
                f'Payroll for {employee.user.get_full_name()} for '
                f'{month}/{year} already exists.'
            )
        
        # Validate month
        if month < 1 or month > 12:
            raise serializers.ValidationError({'month': 'Month must be between 1 and 12.'})
        
        # Validate year
        if year < 2000 or year > 2100:
            raise serializers.ValidationError({'year': 'Invalid year.'})
        
        # Validate amounts
        basic_salary = attrs.get('basic_salary', Decimal('0'))
        allowances = attrs.get('allowances', Decimal('0'))
        bonuses = attrs.get('bonuses', Decimal('0'))
        deductions = attrs.get('deductions', Decimal('0'))
        
        if basic_salary < 0:
            raise serializers.ValidationError({'basic_salary': 'Cannot be negative.'})
        if allowances < 0:
            raise serializers.ValidationError({'allowances': 'Cannot be negative.'})
        if bonuses < 0:
            raise serializers.ValidationError({'bonuses': 'Cannot be negative.'})
        if deductions < 0:
            raise serializers.ValidationError({'deductions': 'Cannot be negative.'})
        
        # Validate employee is active
        if not employee.is_active:
            raise serializers.ValidationError(
                {'employee': 'Cannot create payroll for inactive employee.'}
            )
        
        return attrs
    
    def validate_status(self, value):
        """Validate status transitions"""
        if self.instance:
            current_status = self.instance.status
            
            # Define valid transitions
            valid_transitions = {
                'DRAFT': ['APPROVED', 'PAID'],
                'APPROVED': ['PAID'],
                'PAID': []  # Cannot change from PAID
            }
            
            allowed = valid_transitions.get(current_status, [])
            
            if value != current_status and value not in allowed:
                raise serializers.ValidationError(
                    f'Cannot change status from {current_status} to {value}. '
                    f'Allowed transitions: {", ".join(allowed) if allowed else "None"}'
                )
        
        return value


class PayrollSummarySerializer(serializers.Serializer):
    """Serializer for payroll summary statistics"""
    
    total_employees = serializers.IntegerField()
    total_gross_salary = serializers.DecimalField(max_digits=15, decimal_places=2)
    total_deductions = serializers.DecimalField(max_digits=15, decimal_places=2)
    total_net_salary = serializers.DecimalField(max_digits=15, decimal_places=2)
    
    draft_count = serializers.IntegerField()
    approved_count = serializers.IntegerField()
    paid_count = serializers.IntegerField()
    
    average_gross_salary = serializers.DecimalField(max_digits=10, decimal_places=2)
    average_net_salary = serializers.DecimalField(max_digits=10, decimal_places=2)


class GeneratePayrollSerializer(serializers.Serializer):
    """Serializer for bulk payroll generation"""
    
    month = serializers.IntegerField(min_value=1, max_value=12)
    year = serializers.IntegerField(min_value=2000, max_value=2100)
    department = serializers.IntegerField(required=False, allow_null=True)
    
    # Optional filters
    employee_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        allow_empty=True
    )
    
    # Salary components (if provided, use these; otherwise use employee's current salary)
    use_employee_salary = serializers.BooleanField(default=True)
    default_allowances = serializers.DecimalField(
        max_digits=10, decimal_places=2, required=False, default=Decimal('0')
    )
    default_bonuses = serializers.DecimalField(
        max_digits=10, decimal_places=2, required=False, default=Decimal('0')
    )
    
    def validate(self, attrs):
        """Validate generation parameters"""
        month = attrs['month']
        year = attrs['year']
        
        # Check if payrolls already exist for this month/year
        existing_count = Payroll.objects.filter(
            month=month,
            year=year
        ).count()
        
        if existing_count > 0:
            attrs['existing_count'] = existing_count
        
        return attrs

        month = attrs.get('month')
        if month and (month < 1 or month > 12):
            raise serializers.ValidationError({
                'month': 'Month must be between 1 and 12.'
            })
        
        year = attrs.get('year')
        if year and year < 2000:
            raise serializers.ValidationError({
                'year': 'Year must be 2000 or later.'
            })
        
        return attrs
