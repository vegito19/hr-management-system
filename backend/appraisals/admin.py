from django.contrib import admin
from .models import AppraisalCycle, Appraisal, AppraisalGoal


@admin.register(AppraisalCycle)
class AppraisalCycleAdmin(admin.ModelAdmin):
    list_display = ['name', 'start_date', 'end_date', 'is_active']
    list_filter = ['is_active', 'start_date']
    search_fields = ['name']


class AppraisalGoalInline(admin.TabularInline):
    model = AppraisalGoal
    extra = 1


@admin.register(Appraisal)
class AppraisalAdmin(admin.ModelAdmin):
    list_display = ['employee', 'cycle', 'reviewer', 'final_rating', 'status']
    list_filter = ['status', 'cycle', 'final_rating']
    search_fields = ['employee__employee_id', 'employee__user__first_name', 'employee__user__last_name']
    raw_id_fields = ['employee', 'reviewer']
    inlines = [AppraisalGoalInline]
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('employee', 'cycle', 'reviewer', 'status')
        }),
        ('Self Assessment', {
            'fields': ('self_rating', 'self_comments', 'achievements', 'areas_of_improvement')
        }),
        ('Manager Review', {
            'fields': ('manager_rating', 'manager_comments', 'strengths', 'weaknesses')
        }),
        ('Future Planning', {
            'fields': ('goals_for_next_period', 'training_recommendations')
        }),
        ('Final Assessment', {
            'fields': ('final_rating', 'submitted_date', 'reviewed_date', 'completed_date')
        }),
    )


@admin.register(AppraisalGoal)
class AppraisalGoalAdmin(admin.ModelAdmin):
    list_display = ['appraisal', 'title', 'target_date', 'status', 'achievement_percentage']
    list_filter = ['status', 'target_date']
    search_fields = ['title', 'appraisal__employee__employee_id']
    raw_id_fields = ['appraisal']
