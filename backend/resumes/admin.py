from django.contrib import admin
from .models import Resume, ResumeFile

@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'user', 'name', 'template', 'version_number', 'last_score', 'updated_at']
    list_filter = ['template', 'is_primary']
    search_fields = ['full_name', 'user__email', 'name']
    readonly_fields = ['created_at', 'updated_at']
    ordering = ['-updated_at']

@admin.register(ResumeFile)
class ResumeFileAdmin(admin.ModelAdmin):
    list_display = ['resume', 'file_type', 'uploaded_at']
    readonly_fields = ['uploaded_at']
