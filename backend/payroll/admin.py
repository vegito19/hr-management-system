from django.contrib import admin
from .models import Payroll


@admin.register(Payroll)
class PayrollAdmin(admin.ModelAdmin):
    list_display = ['employee', 'month', 'year', 'gross_salary', 'total_deductions', 'net_salary', 'status']
    list_filter = ['status', 'year', 'month']
    search_fields = ['employee__employee_id', 'employee__user__first_name', 'employee__user__last_name']
    raw_id_fields = ['employee']
    
    fieldsets = (
        ('Employee Information', {
            'fields': ('employee', 'month', 'year')
        }),
        ('Earnings', {
            'fields': ('basic_salary', 'allowances', 'bonus', 'overtime_pay')
        }),
        ('Deductions', {
            'fields': ('tax', 'insurance', 'provident_fund', 'other_deductions')
        }),
        ('Attendance', {
            'fields': ('working_days', 'days_present', 'days_absent')
        }),
        ('Payment Details', {
            'fields': ('status', 'payment_date', 'notes')
        }),
        ('Calculated Fields (Read-only)', {
            'fields': ('gross_salary', 'total_deductions', 'net_salary'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['gross_salary', 'total_deductions', 'net_salary']
