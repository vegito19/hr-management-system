from django.contrib import admin
from .models import Attendance


@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    list_display = ['employee', 'date', 'check_in', 'check_out', 'work_hours', 'status']
    list_filter = ['status', 'date']
    search_fields = ['employee__employee_id', 'employee__user__first_name', 'employee__user__last_name']
    date_hierarchy = 'date'
    raw_id_fields = ['employee']
