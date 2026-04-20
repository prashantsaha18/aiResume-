from django.core.management.base import BaseCommand
from users.models import User


class Command(BaseCommand):
    help = 'Creates a demo user for development testing'

    def handle(self, *args, **options):
        uid = 'demo_uid_dev_12345'
        email = 'demo@resumeai.dev'

        user, created = User.objects.get_or_create(
            firebase_uid=uid,
            defaults={
                'email': email,
                'display_name': 'Demo User',
                'plan': 'pro',
            }
        )

        if created:
            self.stdout.write(self.style.SUCCESS(f'Demo user created: {email}'))
        else:
            self.stdout.write(self.style.WARNING(f'Demo user already exists: {email}'))

        self.stdout.write(f'Firebase UID: {uid}')
