from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BookViewSet, RegisterView, MeProfileView, Home,Book
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView






# Kreiramo router za BookViewSet
router = DefaultRouter()
router.register(r'books', BookViewSet, basename='books')

urlpatterns = [
    # routes za BookViewSet (list, detail, comments, rate)
    path('', include(router.urls)),

    # authentication endpoints
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # user profile
    path('profile/me/', MeProfileView.as_view(), name='profile-me'),
    
]
