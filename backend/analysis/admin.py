from django.contrib import admin
from .models import Analysis, JobMatch

@admin.register(Analysis)
class AnalysisAdmin(admin.ModelAdmin):
    list_display = ['resume', 'ats_score', 'formatting_score', 'content_score', 'created_at']
    list_filter = ['created_at']
    search_fields = ['resume__full_name', 'resume__user__email']
    readonly_fields = ['created_at']
    ordering = ['-created_at']

@admin.register(JobMatch)
class JobMatchAdmin(admin.ModelAdmin):
    list_display = ['resume', 'job_title', 'company', 'match_score', 'should_apply', 'created_at']
    search_fields = ['resume__full_name', 'job_title', 'company']
    readonly_fields = ['created_at']
