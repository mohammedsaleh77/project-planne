from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework.throttling import AnonRateThrottle
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView
from api.views import RegisterView


# ✅ Custom Login View with Rate Limiting (5/minute)
class LoginRateThrottle(AnonRateThrottle):
    scope = 'login'


class ThrottledTokenObtainPairView(TokenObtainPairView):
    """Login endpoint with strict rate limiting: 5 attempts/minute per IP."""
    throttle_classes = [LoginRateThrottle]


def api_home(request):
    return JsonResponse({
        "message": "Welcome to Project Planner API",
        "status": "Secure JWT Backend — Rate Limited",
        "docs": "/api/docs/",
        "endpoints": "/api/",
        "admin": "/admin/"
    })


urlpatterns = [
    path('', api_home, name='api_home'),
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),

    path('api/register/', RegisterView.as_view(), name='api_register'),
    path('api/token/', ThrottledTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # ✅ Swagger / OpenAPI Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
]
