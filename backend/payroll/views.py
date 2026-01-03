"""
API views for Payroll management
"""
from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Sum, Avg, Count
from django.utils import timezone
from decimal import Decimal
from datetime import date

from .models import Payroll, Deduction
from .serializers import (
    DeductionSerializer, PayrollSerializer, PayrollCreateUpdateSerializer,
    PayrollSummarySerializer, GeneratePayrollSerializer
)
from employees.models import Employee
from employees.permissions import IsAdminUser


class DeductionViewSet(viewsets.ModelViewSet):
    """ViewSet for Deduction management"""
    
    queryset = Deduction.objects.all()
    serializer_class = DeductionSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['deduction_type', 'is_active']
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'amount', 'created_at']
    ordering = ['name']
    
    def get_permissions(self):
        """Set permissions based on action"""
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        return [IsAdminUser()]


class PayrollViewSet(viewsets.ModelViewSet):
    """ViewSet for Payroll management"""
    
    queryset = Payroll.objects.select_related(
        'employee__user', 'employee__department'
    ).all()
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['employee', 'month', 'year', 'status']
    search_fields = ['employee__employee_id', 'employee__user__first_name', 'employee__user__last_name']
    ordering_fields = ['month', 'year', 'payment_date', 'net_salary', 'created_at']
    ordering = ['-year', '-month']
    
    def get_permissions(self):
        """Set permissions based on action"""
        if self.action in ['list', 'retrieve', 'my_payroll', 'my_payroll_history']:
            return [IsAuthenticated()]
        return [IsAdminUser()]
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action in ['create', 'update', 'partial_update']:
            return PayrollCreateUpdateSerializer
        elif self.action == 'generate_payroll':
            return GeneratePayrollSerializer
        elif self.action == 'payroll_summary':
            return PayrollSummarySerializer
        return PayrollSerializer
    
    def get_queryset(self):
        """Filter payroll records based on user role"""
        user = self.request.user
        queryset = super().get_queryset()
        
        # Admin can see all payroll records
        if user.role == 'ADMIN':
            return queryset
        
        # Regular employees can only see their own payroll records
        if hasattr(user, 'employee_profile'):
            return queryset.filter(employee__user=user)
        
        return queryset.none()
    
    def create(self, request, *args, **kwargs):
        """Create payroll record - Admin only"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payroll = serializer.save()
        
        # Return with full details
        return Response(
            PayrollSerializer(payroll).data,
            status=status.HTTP_201_CREATED
        )
    
    def update(self, request, *args, **kwargs):
        """Update payroll record - Admin only"""
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        
        # Check if payroll can be edited
        if instance.status == 'PAID':
            return Response(
                {'detail': 'Cannot edit payroll with PAID status.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        payroll = serializer.save()
        
        return Response(PayrollSerializer(payroll).data)
    
    def destroy(self, request, *args, **kwargs):
        """Delete payroll record - Admin only"""
        instance = self.get_object()
        
        # Only allow deletion of DRAFT payrolls
        if instance.status != 'DRAFT':
            return Response(
                {'detail': 'Can only delete payroll with DRAFT status.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        instance.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    
    @action(detail=False, methods=['get'])
    def my_payroll(self, request):
        """Get current employee's latest payroll"""
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        employee = request.user.employee_profile
        
        # Get latest payroll (PAID or APPROVED)
        latest_payroll = Payroll.objects.filter(
            employee=employee,
            status__in=['APPROVED', 'PAID']
        ).order_by('-year', '-month').first()
        
        if not latest_payroll:
            return Response(
                {'detail': 'No payroll records found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = self.get_serializer(latest_payroll)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def my_payroll_history(self, request):
        """Get current employee's payroll history"""
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        employee = request.user.employee_profile
        
        # Get payroll history
        payrolls = Payroll.objects.filter(
            employee=employee
        ).order_by('-year', '-month')
        
        # Filter by year if provided
        year = request.query_params.get('year', None)
        if year:
            payrolls = payrolls.filter(year=int(year))
        
        # Filter by status if provided
        status_filter = request.query_params.get('status', None)
        if status_filter:
            payrolls = payrolls.filter(status=status_filter.upper())
        
        serializer = self.get_serializer(payrolls, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def generate_payroll(self, request):
        """Generate payroll for multiple employees - Admin only"""
        serializer = GeneratePayrollSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        month = serializer.validated_data['month']
        year = serializer.validated_data['year']
        department = serializer.validated_data.get('department', None)
        employee_ids = serializer.validated_data.get('employee_ids', [])
        use_employee_salary = serializer.validated_data.get('use_employee_salary', True)
        default_allowances = serializer.validated_data.get('default_allowances', Decimal('0'))
        default_bonuses = serializer.validated_data.get('default_bonuses', Decimal('0'))
        
        # Get employees to generate payroll for
        employees_query = Employee.objects.filter(is_active=True)
        
        if department:
            employees_query = employees_query.filter(department_id=department)
        
        if employee_ids:
            employees_query = employees_query.filter(id__in=employee_ids)
        
        # Calculate total deductions from active deduction rules
        active_deductions = Deduction.objects.filter(is_active=True)
        
        created_count = 0
        skipped_count = 0
        skipped_employees = []
        
        for employee in employees_query:
            # Check if payroll already exists
            existing = Payroll.objects.filter(
                employee=employee,
                month=month,
                year=year
            ).exists()
            
            if existing:
                skipped_count += 1
                skipped_employees.append({
                    'employee_id': employee.employee_id,
                    'name': employee.user.get_full_name(),
                    'reason': 'Payroll already exists'
                })
                continue
            
            # Get salary components
            if use_employee_salary:
                basic_salary = employee.salary
                allowances = default_allowances
                bonuses = default_bonuses
            else:
                # Use default values (if implementing custom logic)
                basic_salary = employee.salary
                allowances = default_allowances
                bonuses = default_bonuses
            
            # Calculate gross salary
            gross_salary = basic_salary + allowances + bonuses
            
            # Calculate deductions
            total_deductions = Decimal('0')
            for deduction in active_deductions:
                if deduction.deduction_type == 'FIXED':
                    total_deductions += deduction.amount
                else:  # PERCENTAGE
                    total_deductions += (gross_salary * deduction.amount) / 100
            
            # Create payroll
            Payroll.objects.create(
                employee=employee,
                month=month,
                year=year,
                basic_salary=basic_salary,
                allowances=allowances,
                bonuses=bonuses,
                deductions=total_deductions,
                status='DRAFT'
            )
            created_count += 1
        
        return Response({
            'message': 'Payroll generation completed.',
            'month': month,
            'year': year,
            'total_employees': employees_query.count(),
            'created': created_count,
            'skipped': skipped_count,
            'skipped_details': skipped_employees
        }, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        """Approve payroll - Admin only"""
        payroll = self.get_object()
        
        if payroll.status != 'DRAFT':
            return Response(
                {
                    'detail': f'Cannot approve. Payroll status is {payroll.status}.',
                    'current_status': payroll.status
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        payroll.status = 'APPROVED'
        payroll.save()
        
        return Response({
            'message': 'Payroll approved successfully.',
            'payroll': PayrollSerializer(payroll).data
        })
    
    @action(detail=True, methods=['post'])
    def mark_as_paid(self, request, pk=None):
        """Mark payroll as paid - Admin only"""
        payroll = self.get_object()
        
        if payroll.status not in ['DRAFT', 'APPROVED']:
            return Response(
                {
                    'detail': f'Cannot mark as paid. Payroll status is {payroll.status}.',
                    'current_status': payroll.status
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get payment date from request or use current date
        payment_date = request.data.get('payment_date', None)
        if payment_date:
            from datetime import datetime
            payroll.payment_date = datetime.strptime(payment_date, '%Y-%m-%d').date()
        elif not payroll.payment_date:
            payroll.payment_date = timezone.now().date()
        
        payroll.status = 'PAID'
        payroll.save()
        
        return Response({
            'message': 'Payroll marked as paid successfully.',
            'payroll': PayrollSerializer(payroll).data
        })
    
    @action(detail=False, methods=['post'])
    def bulk_approve(self, request):
        """Bulk approve payrolls - Admin only"""
        payroll_ids = request.data.get('payroll_ids', [])
        
        if not payroll_ids:
            return Response(
                {'detail': 'No payroll IDs provided.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get DRAFT payrolls
        payrolls = Payroll.objects.filter(
            id__in=payroll_ids,
            status='DRAFT'
        )
        
        updated_count = payrolls.update(status='APPROVED')
        
        return Response({
            'message': f'{updated_count} payroll(s) approved successfully.',
            'updated_count': updated_count
        })
    
    @action(detail=False, methods=['post'])
    def bulk_mark_paid(self, request):
        """Bulk mark payrolls as paid - Admin only"""
        payroll_ids = request.data.get('payroll_ids', [])
        payment_date = request.data.get('payment_date', None)
        
        if not payroll_ids:
            return Response(
                {'detail': 'No payroll IDs provided.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get DRAFT or APPROVED payrolls
        payrolls = Payroll.objects.filter(
            id__in=payroll_ids,
            status__in=['DRAFT', 'APPROVED']
        )
        
        # Set payment date
        if payment_date:
            from datetime import datetime
            payment_date_obj = datetime.strptime(payment_date, '%Y-%m-%d').date()
        else:
            payment_date_obj = timezone.now().date()
        
        updated_count = 0
        for payroll in payrolls:
            if not payroll.payment_date:
                payroll.payment_date = payment_date_obj
            payroll.status = 'PAID'
            payroll.save()
            updated_count += 1
        
        return Response({
            'message': f'{updated_count} payroll(s) marked as paid successfully.',
            'updated_count': updated_count,
            'payment_date': str(payment_date_obj)
        })
    
    @action(detail=False, methods=['get'])
    def payroll_summary(self, request):
        """Get payroll summary statistics - Admin only"""
        # Get filters
        month = request.query_params.get('month', None)
        year = request.query_params.get('year', None)
        department = request.query_params.get('department', None)
        
        queryset = Payroll.objects.all()
        
        if month:
            queryset = queryset.filter(month=int(month))
        if year:
            queryset = queryset.filter(year=int(year))
        if department:
            queryset = queryset.filter(employee__department_id=int(department))
        
        # Calculate aggregates
        aggregates = queryset.aggregate(
            total_gross=Sum('gross_salary'),
            total_deductions=Sum('deductions'),
            total_net=Sum('net_salary'),
            avg_gross=Avg('gross_salary'),
            avg_net=Avg('net_salary'),
            total_employees=Count('id')
        )
        
        # Count by status
        status_counts = queryset.values('status').annotate(count=Count('id'))
        
        draft_count = 0
        approved_count = 0
        paid_count = 0
        
        for item in status_counts:
            if item['status'] == 'DRAFT':
                draft_count = item['count']
            elif item['status'] == 'APPROVED':
                approved_count = item['count']
            elif item['status'] == 'PAID':
                paid_count = item['count']
        
        summary_data = {
            'total_employees': aggregates['total_employees'] or 0,
            'total_gross_salary': aggregates['total_gross'] or Decimal('0'),
            'total_deductions': aggregates['total_deductions'] or Decimal('0'),
            'total_net_salary': aggregates['total_net'] or Decimal('0'),
            'draft_count': draft_count,
            'approved_count': approved_count,
            'paid_count': paid_count,
            'average_gross_salary': aggregates['avg_gross'] or Decimal('0'),
            'average_net_salary': aggregates['avg_net'] or Decimal('0')
        }
        
        serializer = PayrollSummarySerializer(summary_data)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def pending_approvals(self, request):
        """Get pending payroll approvals - Admin only"""
        queryset = Payroll.objects.filter(
            status='DRAFT'
        ).select_related('employee__user', 'employee__department').order_by('-created_at')
        
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'count': queryset.count(),
            'results': serializer.data
        })
    
    def get_queryset(self):
        """Filter payroll based on user role"""
        user = self.request.user
        queryset = super().get_queryset()
        
        # Admin and HR can see all payroll records
        if user.is_hr:
            return queryset
        
        # Regular employees can only see their own payroll
        if hasattr(user, 'employee_profile'):
            return queryset.filter(employee__user=user)
        
        return queryset.none()
    
    @action(detail=False, methods=['get'])
    def my_payroll(self, request):
        """Get current employee's payroll records"""
        if not hasattr(request.user, 'employee_profile'):
            return Response(
                {'detail': 'Employee profile not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        queryset = Payroll.objects.filter(
            employee=request.user.employee_profile
        ).order_by('-year', '-month')
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def mark_paid(self, request, pk=None):
        """Mark payroll as paid"""
        payroll = self.get_object()
        
        if payroll.status == 'PAID':
            return Response(
                {'detail': 'Payroll already marked as paid.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        from django.utils import timezone
        payroll.status = 'PAID'
        payroll.payment_date = timezone.now().date()
        payroll.save()
        
        serializer = self.get_serializer(payroll)
        return Response(serializer.data)
