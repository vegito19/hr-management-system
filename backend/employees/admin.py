from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Employee


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'first_name', 'last_name', 'role', 'is_active']
    list_filter = ['role', 'is_active', 'is_staff']
    search_fields = ['username', 'email', 'first_name', 'last_name']
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Additional Info', {'fields': ('role', 'phone')}),
    )
    
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Additional Info', {'fields': ('email', 'role', 'phone')}),
    )


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ['employee_id', 'full_name', 'department', 'position', 'status', 'date_of_joining']
    list_filter = ['status', 'employment_type', 'department']
    search_fields = ['employee_id', 'user__first_name', 'user__last_name', 'user__email', 'position']
    raw_id_fields = ['user', 'manager']
    date_hierarchy = 'date_of_joining'
    
    fieldsets = (
        ('User Account', {
            'fields': ('user',)
        }),
        ('Employee Information', {
            'fields': ('employee_id', 'department', 'manager', 'position', 'employment_type', 'status')
        }),
        ('Personal Information', {
            'fields': ('date_of_birth', 'gender', 'address', 'emergency_contact_name', 'emergency_contact_phone', 'profile_picture', 'bio')
        }),
        ('Employment Details', {
            'fields': ('date_of_joining', 'date_of_leaving', 'salary')
        }),
        ('Skills', {
            'fields': ('skills',)
        }),
    )
