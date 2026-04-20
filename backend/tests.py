"""
Basic tests for the ResumeAI Pro backend.
Run: python manage.py test
"""
from django.test import TestCase
from django.urls import reverse
from unittest.mock import patch, MagicMock
from users.models import User
from resumes.models import Resume


class UserModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            firebase_uid='test_uid_123',
            email='test@example.com',
            display_name='Test User'
        )

    def test_user_created(self):
        self.assertEqual(self.user.email, 'test@example.com')
        self.assertEqual(self.user.firebase_uid, 'test_uid_123')
        self.assertEqual(self.user.plan, 'free')

    def test_full_name_property(self):
        self.assertEqual(self.user.full_name, 'Test User')

    def test_full_name_fallback(self):
        user = User.objects.create_user(
            firebase_uid='test_uid_456',
            email='noname@example.com'
        )
        self.assertEqual(user.full_name, 'noname')

    def test_str_representation(self):
        self.assertEqual(str(self.user), 'test@example.com')


class ResumeModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            firebase_uid='resume_test_uid',
            email='resume@example.com'
        )
        self.resume = Resume.objects.create(
            user=self.user,
            name='Test Resume',
            full_name='John Doe',
            email='john@example.com',
            summary='Experienced engineer',
            technical_skills=['Python', 'Django', 'React'],
            experience=[{
                'title': 'Engineer',
                'company': 'Acme',
                'period': '2020-Present',
                'bullets': ['Built APIs', 'Led team of 5']
            }],
            education=[{
                'degree': 'B.S. CS',
                'school': 'MIT',
                'year': '2020',
                'gpa': '3.9'
            }]
        )

    def test_resume_created(self):
        self.assertEqual(self.resume.full_name, 'John Doe')
        self.assertEqual(self.resume.user, self.user)

    def test_to_text_includes_name(self):
        text = self.resume.to_text()
        self.assertIn('John Doe', text)
        self.assertIn('Python', text)
        self.assertIn('Engineer', text)
        self.assertIn('Acme', text)

    def test_to_text_includes_summary(self):
        text = self.resume.to_text()
        self.assertIn('Experienced engineer', text)

    def test_str_representation(self):
        self.assertIn('John Doe', str(self.resume))


class AuthenticationTest(TestCase):
    """Test Firebase token authentication flow."""

    @patch('users.authentication.auth.verify_id_token')
    def test_valid_token_creates_user(self, mock_verify):
        mock_verify.return_value = {
            'uid': 'new_firebase_uid',
            'email': 'newuser@example.com',
            'name': 'New User',
            'picture': ''
        }

        from rest_framework.test import APIRequestFactory
        from users.authentication import FirebaseAuthentication

        factory = APIRequestFactory()
        request = factory.get('/api/users/profile/')
        request.META['HTTP_AUTHORIZATION'] = 'Bearer fake_token_for_testing'

        auth = FirebaseAuthentication()

        with patch('users.authentication.init_firebase'):
            user, token = auth.authenticate(request)

        self.assertEqual(user.email, 'newuser@example.com')
        self.assertEqual(user.firebase_uid, 'new_firebase_uid')

    def test_missing_token_returns_none(self):
        from rest_framework.test import APIRequestFactory
        from users.authentication import FirebaseAuthentication

        factory = APIRequestFactory()
        request = factory.get('/api/users/profile/')

        auth = FirebaseAuthentication()
        result = auth.authenticate(request)
        self.assertIsNone(result)


class ResumeAPITest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            firebase_uid='api_test_uid',
            email='api@example.com',
            display_name='API Tester'
        )

    def _get_client(self):
        from rest_framework.test import APIClient
        client = APIClient()
        client.force_authenticate(user=self.user)
        return client

    def test_list_resumes_empty(self):
        client = self._get_client()
        response = client.get('/api/resumes/')
        self.assertEqual(response.status_code, 200)

    def test_create_resume(self):
        client = self._get_client()
        data = {
            'name': 'My New Resume',
            'full_name': 'API Tester',
            'email': 'api@example.com',
            'summary': 'Test summary',
            'technical_skills': ['Python', 'React'],
            'experience': [],
            'education': [],
            'projects': [],
        }
        response = client.post('/api/resumes/', data, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['name'], 'My New Resume')
        self.assertEqual(response.data['version_number'], 1)

    def test_update_resume(self):
        client = self._get_client()
        resume = Resume.objects.create(
            user=self.user,
            name='Original Name',
            full_name='Test Person'
        )
        response = client.patch(
            f'/api/resumes/{resume.id}/',
            {'name': 'Updated Name'},
            format='json'
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['name'], 'Updated Name')

    def test_delete_resume(self):
        client = self._get_client()
        resume = Resume.objects.create(
            user=self.user,
            name='To Delete',
            full_name='Delete Me'
        )
        response = client.delete(f'/api/resumes/{resume.id}/')
        self.assertEqual(response.status_code, 204)
        self.assertFalse(Resume.objects.filter(id=resume.id).exists())

    def test_cannot_access_other_users_resume(self):
        other_user = User.objects.create_user(
            firebase_uid='other_uid',
            email='other@example.com'
        )
        resume = Resume.objects.create(
            user=other_user,
            name='Private Resume',
            full_name='Other Person'
        )
        client = self._get_client()
        response = client.get(f'/api/resumes/{resume.id}/')
        self.assertEqual(response.status_code, 404)

    def test_duplicate_resume(self):
        client = self._get_client()
        resume = Resume.objects.create(
            user=self.user,
            name='Original',
            full_name='Test',
            technical_skills=['Python']
        )
        response = client.post(f'/api/resumes/{resume.id}/duplicate/')
        self.assertEqual(response.status_code, 201)
        self.assertIn('Copy', response.data['name'])


class DashboardTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            firebase_uid='dash_test_uid',
            email='dash@example.com'
        )

    def test_dashboard_stats(self):
        from rest_framework.test import APIClient
        client = APIClient()
        client.force_authenticate(user=self.user)
        response = client.get('/api/users/dashboard/')
        self.assertEqual(response.status_code, 200)
        self.assertIn('resume_count', response.data)
        self.assertIn('analysis_count', response.data)
        self.assertIn('plan', response.data)
