"""
API views for Attendance management
"""
from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Sum, Count, Q
from django.utils import timezone
from datetime import datetime, timedelta

from .models import Attendance
from .serializers import (
    AttendanceSerializer, AttendanceSummarySerializer,
    CheckInSerializer, CheckOutSerializer
)
from employees.permissions import IsAdminUser, IsEmployeeOwnerOrManager


class AttendanceViewSet(viewsets.ModelViewSet):
    """ViewSet for Attendance management"""
    
    queryset = Attendance.objects.select_related('employee__user').all()
    serializer_class = AttendanceSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['employee', 'status', 'date', 'is_late']
    search_fields = ['employee__employee_id', 'employee__user__first_name', 'employee__user__last_name']
    ordering_fields = ['date', 'check_in', 'work_hours']
    ordering = ['-date']
    
    def get_permissions(self):
        """Set permissions based on action"""
        if self.action in ['list', 'retrieve', 'my_attendance', 'daily_summary', 
                           'weekly_summary', 'monthly_summary']:
            return [IsAuthenticated()]
        elif self.action in ['check_in', 'check_out']:
            return [IsAuthenticated()]
        elif self.action in ['create', 'update', 'partial_update', 'destroy', 
                             'mark_absent', 'mark_on_leave', 'team_summary', 'bulk_mark_absent']:
            return [IsAdminUser()]
        return [IsAuthenticated()]
    
    def get_queryset(self):
        """Filter attendance based on user role"""
        user = self.request.user
        queryset = super().get_queryset()
        
        # Admin can see all attendance
        if user.role == 'ADMIN':
            return queryset
        
        # Regular employees can only see their own attendance
        if hasattr(user, 'employee_profile'):
            return queryset.filter(employee__user=user)
        
        return queryset.none()
    
    @action(detail=False, methods=['post'])
    def check_in(self, request):
        """Check in for today - Employee self-service"""
        # Validate employee profile exists
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = CheckInSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        today = timezone.now().date()
        current_time = timezone.now().time()
        employee = request.user.employee_profile
        
        # Edge case: Check if already checked in
        existing_attendance = Attendance.objects.filter(
            employee=employee, 
            date=today
        ).first()
        
        if existing_attendance:
            if existing_attendance.check_in:
                return Response(
                    {
                        'detail': 'Already checked in for today.',
                        'check_in_time': existing_attendance.check_in,
                        'attendance': AttendanceSerializer(existing_attendance).data
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        # Edge case: Prevent check-in for inactive employees
        if employee.status != 'ACTIVE':
            return Response(
                {'detail': f'Cannot check in. Employee status: {employee.status}'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Create attendance record
        attendance = Attendance.objects.create(
            employee=employee,
            date=today,
            check_in=current_time,
            notes=serializer.validated_data.get('notes', '')
        )
        
        return Response({
            'message': 'Checked in successfully.',
            'check_in_time': current_time,
            'is_late': attendance.is_late,
            'attendance': AttendanceSerializer(attendance).data
        }, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['post'])
    def check_out(self, request):
        """Check out for today - Employee self-service"""
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = CheckOutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        today = timezone.now().date()
        current_time = timezone.now().time()
        employee = request.user.employee_profile
        
        # Edge case: Find today's attendance record
        try:
            attendance = Attendance.objects.get(employee=employee, date=today)
        except Attendance.DoesNotExist:
            return Response(
                {
                    'detail': 'No check-in record found for today. Please check in first.',
                    'suggestion': 'Use the check-in endpoint to start your attendance.'
                },
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Edge case: Already checked out
        if attendance.check_out:
            return Response(
                {
                    'detail': 'Already checked out for today.',
                    'check_out_time': attendance.check_out,
                    'work_hours': attendance.work_hours,
                    'attendance': AttendanceSerializer(attendance).data
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Update check-out time
        attendance.check_out = current_time
        if serializer.validated_data.get('notes'):
            attendance.notes = serializer.validated_data['notes']
        attendance.save()  # This triggers work hours calculation
        
        return Response({
            'message': 'Checked out successfully.',
            'check_out_time': current_time,
            'work_hours': attendance.work_hours,
            'overtime_hours': attendance.overtime_hours,
            'status': attendance.status,
            'attendance': AttendanceSerializer(attendance).data
        })
    
    @action(detail=False, methods=['get'])
    def my_attendance(self, request):
        """Get current employee's attendance records"""
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Query parameters for filtering
        month = request.query_params.get('month')
        year = request.query_params.get('year')
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')
        
        queryset = Attendance.objects.filter(employee=request.user.employee_profile)
        
        # Filter by month and year
        if month and year:
            try:
                queryset = queryset.filter(date__month=int(month), date__year=int(year))
            except ValueError:
                return Response(
                    {'detail': 'Invalid month or year format.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        # Filter by date range
        elif start_date and end_date:
            try:
                start = datetime.strptime(start_date, '%Y-%m-%d').date()
                end = datetime.strptime(end_date, '%Y-%m-%d').date()
                queryset = queryset.filter(date__gte=start, date__lte=end)
            except ValueError:
                return Response(
                    {'detail': 'Invalid date format. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def daily_summary(self, request):
        """Get daily attendance summary for current employee"""
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Get date from query params or use today
        date_str = request.query_params.get('date')
        if date_str:
            try:
                date = datetime.strptime(date_str, '%Y-%m-%d').date()
            except ValueError:
                return Response(
                    {'detail': 'Invalid date format. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
            date = timezone.now().date()
        
        employee = request.user.employee_profile
        summary = Attendance.get_daily_summary(employee, date)
        
        if not summary:
            return Response({
                'date': date,
                'status': 'No attendance record',
                'message': 'No attendance record found for this date.'
            })
        
        return Response(AttendanceSerializer(summary).data)
    
    @action(detail=False, methods=['get'])
    def weekly_summary(self, request):
        """Get weekly attendance summary for current employee"""
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Get week from query params or use current week
        start_date_str = request.query_params.get('start_date')
        end_date_str = request.query_params.get('end_date')
        
        if start_date_str and end_date_str:
            try:
                start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
                end_date = datetime.strptime(end_date_str, '%Y-%m-%d').date()
            except ValueError:
                return Response(
                    {'detail': 'Invalid date format. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
            # Default to current week (Monday to Sunday)
            today = timezone.now().date()
            start_date = today - timedelta(days=today.weekday())  # Monday
            end_date = start_date + timedelta(days=6)  # Sunday
        
        employee = request.user.employee_profile
        summary = Attendance.get_weekly_summary(employee, start_date, end_date)
        
        # Get detailed records
        records = Attendance.objects.filter(
            employee=employee,
            date__gte=start_date,
            date__lte=end_date
        ).order_by('date')
        
        return Response({
            'period': {
                'start_date': start_date,
                'end_date': end_date,
                'days_in_period': (end_date - start_date).days + 1
            },
            'summary': AttendanceSummarySerializer(summary).data,
            'records': AttendanceSerializer(records, many=True).data
        })
    
    @action(detail=False, methods=['get'])
    def monthly_summary(self, request):
        """Get monthly attendance summary for current employee"""
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Get month and year from query params or use current month
        month = request.query_params.get('month')
        year = request.query_params.get('year')
        
        if month and year:
            try:
                month = int(month)
                year = int(year)
                if month < 1 or month > 12:
                    raise ValueError
            except ValueError:
                return Response(
                    {'detail': 'Invalid month or year.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
            today = timezone.now().date()
            month = today.month
            year = today.year
        
        employee = request.user.employee_profile
        summary = Attendance.get_monthly_summary(employee, year, month)
        
        # Get detailed records
        records = Attendance.objects.filter(
            employee=employee,
            date__year=year,
            date__month=month
        ).order_by('date')
        
        # Calculate working days in month
        from calendar import monthrange
        _, days_in_month = monthrange(year, month)
        
        return Response({
            'period': {
                'month': month,
                'year': year,
                'days_in_month': days_in_month
            },
            'summary': AttendanceSummarySerializer(summary).data,
            'records': AttendanceSerializer(records, many=True).data
        })
    
    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def mark_absent(self, request, pk=None):
        """Mark an employee as absent for a specific date - Admin only"""
        attendance = self.get_object()
        
        # Edge case: Can't mark as absent if already checked in
        if attendance.check_in:
            return Response(
                {'detail': 'Cannot mark as absent. Employee has already checked in.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        attendance.status = 'ABSENT'
        attendance.save()
        
        return Response({
            'message': 'Marked as absent successfully.',
            'attendance': AttendanceSerializer(attendance).data
        })
    
    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def mark_on_leave(self, request, pk=None):
        """Mark an employee as on leave - Admin only"""
        attendance = self.get_object()
        
        attendance.status = 'ON_LEAVE'
        attendance.notes = request.data.get('notes', 'On approved leave')
        attendance.save()
        
        return Response({
            'message': 'Marked as on leave successfully.',
            'attendance': AttendanceSerializer(attendance).data
        })
    
    @action(detail=False, methods=['get'], permission_classes=[IsAdminUser])
    def team_summary(self, request):
        """Get attendance summary for all employees - Admin only"""
        # Get date range
        start_date_str = request.query_params.get('start_date')
        end_date_str = request.query_params.get('end_date')
        
        if start_date_str and end_date_str:
            try:
                start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
                end_date = datetime.strptime(end_date_str, '%Y-%m-%d').date()
            except ValueError:
                return Response(
                    {'detail': 'Invalid date format. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
            # Default to current month
            today = timezone.now().date()
            start_date = today.replace(day=1)
            from calendar import monthrange
            _, last_day = monthrange(today.year, today.month)
            end_date = today.replace(day=last_day)
        
        # Get all employees
        from employees.models import Employee
        employees = Employee.objects.filter(status='ACTIVE')
        
        team_data = []
        for employee in employees:
            summary = Attendance.get_weekly_summary(employee, start_date, end_date)
            team_data.append({
                'employee': {
                    'id': employee.id,
                    'employee_id': employee.employee_id,
                    'name': employee.full_name,
                    'position': employee.position
                },
                'summary': AttendanceSummarySerializer(summary).data
            })
        
        return Response({
            'period': {
                'start_date': start_date,
                'end_date': end_date
            },
            'team_summary': team_data
        })
    
    @action(detail=False, methods=['post'], permission_classes=[IsAdminUser])
    def bulk_mark_absent(self, request):
        """Bulk mark employees as absent - Admin only"""
        date_str = request.data.get('date')
        employee_ids = request.data.get('employee_ids', [])
        
        if not date_str or not employee_ids:
            return Response(
                {'detail': 'Date and employee_ids are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            date = datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            return Response(
                {'detail': 'Invalid date format. Use YYYY-MM-DD.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        from employees.models import Employee
        employees = Employee.objects.filter(id__in=employee_ids)
        
        created_count = 0
        for employee in employees:
            # Check if attendance already exists
            if not Attendance.objects.filter(employee=employee, date=date).exists():
                Attendance.objects.create(
                    employee=employee,
                    date=date,
                    status='ABSENT',
                    notes='Marked absent by admin'
                )
                created_count += 1
        
        return Response({
            'message': f'Successfully marked {created_count} employees as absent.',
            'date': date,
            'employees_processed': created_count
        })
