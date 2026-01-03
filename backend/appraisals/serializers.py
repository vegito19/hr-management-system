"""
Serializers for Appraisal models
"""
from rest_framework import serializers
from .models import AppraisalCycle, Appraisal, AppraisalGoal


class AppraisalCycleSerializer(serializers.ModelSerializer):
    """Serializer for AppraisalCycle model"""
    
    class Meta:
        model = AppraisalCycle
        fields = [
            'id', 'name', 'start_date', 'end_date', 'description',
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class AppraisalGoalSerializer(serializers.ModelSerializer):
    """Serializer for AppraisalGoal model"""
    
    class Meta:
        model = AppraisalGoal
        fields = [
            'id', 'appraisal', 'title', 'description', 'target_date',
            'status', 'achievement_percentage', 'notes',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class AppraisalSerializer(serializers.ModelSerializer):
    """Serializer for Appraisal model"""
    
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_id_display = serializers.CharField(source='employee.employee_id', read_only=True)
    reviewer_name = serializers.CharField(source='reviewer.full_name', read_only=True)
    cycle_name = serializers.CharField(source='cycle.name', read_only=True)
    goals = AppraisalGoalSerializer(many=True, read_only=True)
    
    # Rating display
    self_rating_display = serializers.CharField(source='get_self_rating_display', read_only=True)
    manager_rating_display = serializers.CharField(source='get_manager_rating_display', read_only=True)
    final_rating_display = serializers.CharField(source='get_final_rating_display', read_only=True)
    
    class Meta:
        model = Appraisal
        fields = [
            'id', 'employee', 'employee_name', 'employee_id_display',
            'cycle', 'cycle_name', 'reviewer', 'reviewer_name',
            'self_rating', 'self_rating_display', 'self_comments',
            'achievements', 'areas_of_improvement',
            'manager_rating', 'manager_rating_display', 'manager_comments',
            'strengths', 'weaknesses', 'goals_for_next_period',
            'training_recommendations', 'final_rating', 'final_rating_display',
            'status', 'submitted_date', 'reviewed_date', 'completed_date',
            'goals', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'submitted_date', 'reviewed_date', 'completed_date',
            'created_at', 'updated_at'
        ]
