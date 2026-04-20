class FirebaseAuthMiddleware:
    """
    Middleware that attaches Firebase user info to request.
    The actual auth happens in FirebaseAuthentication class.
    This middleware handles pre-flight OPTIONS requests.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.method == 'OPTIONS':
            from django.http import HttpResponse
            response = HttpResponse()
            response['Access-Control-Allow-Origin'] = '*'
            response['Access-Control-Allow-Methods'] = 'GET, POST, PUT, PATCH, DELETE, OPTIONS'
            response['Access-Control-Allow-Headers'] = 'Authorization, Content-Type'
            return response
        return self.get_response(request)
