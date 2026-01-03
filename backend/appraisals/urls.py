"""
URL configuration for appraisals app
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AppraisalCycleViewSet, AppraisalViewSet, AppraisalGoalViewSet

router = DefaultRouter()
router.register(r'cycles', AppraisalCycleViewSet, basename='appraisalcycle')
router.register(r'goals', AppraisalGoalViewSet, basename='appraisalgoal')
router.register(r'', AppraisalViewSet, basename='appraisal')

urlpatterns = [
    path('', include(router.urls)),
]
