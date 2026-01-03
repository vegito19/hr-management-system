"""
Serializers for Department models
"""
from rest_framework import serializers
from .models import Department


class DepartmentSerializer(serializers.ModelSerializer):
    """Serializer for Department model"""
    
    head_name = serializers.CharField(source='head.full_name', read_only=True)
    employee_count = serializers.IntegerField(read_only=True)
    parent_department_name = serializers.CharField(source='parent_department.name', read_only=True)
    
    class Meta:
        model = Department
        fields = [
            'id', 'name', 'code', 'description', 'head', 'head_name',
            'parent_department', 'parent_department_name', 'employee_count',
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'employee_count']
    
    def validate_code(self, value):
        """Ensure department code is unique"""
        if self.instance:
            if Department.objects.exclude(pk=self.instance.pk).filter(code=value).exists():
                raise serializers.ValidationError("Department code already exists.")
        else:
            if Department.objects.filter(code=value).exists():
                raise serializers.ValidationError("Department code already exists.")
        return value


class DepartmentBasicSerializer(serializers.ModelSerializer):
    """Basic department serializer for nested representations"""
    
    class Meta:
        model = Department
        fields = ['id', 'name', 'code']
        read_only_fields = fields
