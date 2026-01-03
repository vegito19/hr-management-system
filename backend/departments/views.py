"""
API views for Department management
"""
from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend

from .models import Department
from .serializers import DepartmentSerializer
from employees.permissions import IsHRUser


class DepartmentViewSet(viewsets.ModelViewSet):
    """ViewSet for Department management"""
    
    queryset = Department.objects.select_related('head', 'parent_department').all()
    serializer_class = DepartmentSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['is_active', 'parent_department']
    search_fields = ['name', 'code', 'description']
    ordering_fields = ['name', 'code', 'created_at']
    ordering = ['name']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        return [IsHRUser()]
    
    @action(detail=True, methods=['get'])
    def employees(self, request, pk=None):
        """Get all employees in a department"""
        from employees.serializers import EmployeeBasicSerializer
        
        department = self.get_object()
        employees = department.employees.filter(status='ACTIVE').select_related('user')
        serializer = EmployeeBasicSerializer(employees, many=True)
        return Response(serializer.data)
