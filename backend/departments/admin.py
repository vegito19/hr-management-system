from django.contrib import admin
from .models import Department


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ['code', 'name', 'head', 'employee_count', 'is_active']
    list_filter = ['is_active', 'parent_department']
    search_fields = ['name', 'code', 'description']
    raw_id_fields = ['head']
