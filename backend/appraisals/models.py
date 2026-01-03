"""
Performance appraisal models for Dayflow HRMS
"""
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class AppraisalCycle(models.Model):
    """Appraisal cycle/period definition"""
    
    name = models.CharField(max_length=100)
    start_date = models.DateField()
    end_date = models.DateField()
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-start_date']
        verbose_name = 'Appraisal Cycle'
        verbose_name_plural = 'Appraisal Cycles'
    
    def __str__(self):
        return f"{self.name} ({self.start_date} to {self.end_date})"


class Appraisal(models.Model):
    """Performance appraisal for employees"""
    
    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('SUBMITTED', 'Submitted'),
        ('REVIEWED', 'Reviewed'),
        ('COMPLETED', 'Completed'),
    ]
    
    RATING_CHOICES = [
        (1, 'Poor'),
        (2, 'Below Average'),
        (3, 'Average'),
        (4, 'Good'),
        (5, 'Excellent'),
    ]
    
    employee = models.ForeignKey(
        'employees.Employee',
        on_delete=models.CASCADE,
        related_name='appraisals'
    )
    cycle = models.ForeignKey(
        AppraisalCycle,
        on_delete=models.CASCADE,
        related_name='appraisals'
    )
    reviewer = models.ForeignKey(
        'employees.Employee',
        on_delete=models.SET_NULL,
        null=True,
        related_name='reviewed_appraisals'
    )
    
    # Self-assessment
    self_rating = models.IntegerField(
        choices=RATING_CHOICES,
        null=True,
        blank=True
    )
    self_comments = models.TextField(blank=True)
    achievements = models.TextField(blank=True)
    areas_of_improvement = models.TextField(blank=True)
    
    # Manager review
    manager_rating = models.IntegerField(
        choices=RATING_CHOICES,
        null=True,
        blank=True
    )
    manager_comments = models.TextField(blank=True)
    strengths = models.TextField(blank=True)
    weaknesses = models.TextField(blank=True)
    
    # Goals
    goals_for_next_period = models.TextField(blank=True)
    training_recommendations = models.TextField(blank=True)
    
    # Overall
    final_rating = models.IntegerField(
        choices=RATING_CHOICES,
        null=True,
        blank=True
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='DRAFT'
    )
    
    submitted_date = models.DateTimeField(null=True, blank=True)
    reviewed_date = models.DateTimeField(null=True, blank=True)
    completed_date = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Appraisal'
        verbose_name_plural = 'Appraisals'
        unique_together = [['employee', 'cycle']]
        indexes = [
            models.Index(fields=['employee', 'cycle']),
            models.Index(fields=['status']),
        ]
    
    def __str__(self):
        return f"{self.employee.employee_id} - {self.cycle.name}"


class AppraisalGoal(models.Model):
    """Individual goals within an appraisal"""
    
    STATUS_CHOICES = [
        ('NOT_STARTED', 'Not Started'),
        ('IN_PROGRESS', 'In Progress'),
        ('COMPLETED', 'Completed'),
        ('DEFERRED', 'Deferred'),
    ]
    
    appraisal = models.ForeignKey(
        Appraisal,
        on_delete=models.CASCADE,
        related_name='goals'
    )
    title = models.CharField(max_length=200)
    description = models.TextField()
    target_date = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='NOT_STARTED'
    )
    achievement_percentage = models.IntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)]
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['target_date']
        verbose_name = 'Appraisal Goal'
        verbose_name_plural = 'Appraisal Goals'
    
    def __str__(self):
        return f"{self.appraisal.employee.employee_id} - {self.title}"
