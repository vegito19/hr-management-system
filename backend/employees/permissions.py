"""
Custom permissions for Dayflow HRMS
"""
from rest_framework import permissions


class IsAdminUser(permissions.BasePermission):
    """Allow access only to admin users"""
    
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'ADMIN'
        )


class IsEmailVerified(permissions.BasePermission):
    """Allow access only to users with verified emails"""
    
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.is_email_verified
        )
    
    message = 'Email verification required. Please verify your email to access this resource.'


class IsOwnerOrAdmin(permissions.BasePermission):
    """Allow owners to edit their own records, admins can edit all"""
    
    def has_object_permission(self, request, view, obj):
        # Admin can access everything
        if request.user.role == 'ADMIN':
            return True
        
        # Read permissions for authenticated users
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Check if obj has user attribute
        if hasattr(obj, 'user'):
            return obj.user == request.user
        
        # Check if obj is the user itself
        if obj == request.user:
            return True
        
        return False


class IsEmployeeOwnerOrManager(permissions.BasePermission):
    """Allow employee owner or admin to access"""
    
    def has_object_permission(self, request, view, obj):
        user = request.user
        
        # Admin can access all
        if user.role == 'ADMIN':
            return True
        
        # Check if it's the employee's own record
        if hasattr(obj, 'user'):
            if obj.user == request.user:
                return True
        
        # Check if obj has employee attribute
        if hasattr(obj, 'employee'):
            if obj.employee.user == request.user:
                return True
        
        return False


class IsAdminOrReadOnly(permissions.BasePermission):
    """Allow read access to all authenticated users, write access to admins only"""
    
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Read permissions for any authenticated user
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Write permissions only for admins
        return request.user.role == 'ADMIN'
