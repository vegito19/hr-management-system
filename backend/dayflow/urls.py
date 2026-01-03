"""
URL configuration for Dayflow HRMS project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # path('api/employees/', include('employees.urls')),
    # path('api/departments/', include('departments.urls')),
    # path('api/attendance/', include('attendance.urls')),
    # path('api/leaves/', include('leaves.urls')),
    # path('api/payroll/', include('payroll.urls')),
    # path('api/appraisals/', include('appraisals.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
