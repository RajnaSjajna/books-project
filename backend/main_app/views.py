from rest_framework import viewsets, generics, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.contrib.auth.models import User
from rest_framework.permissions import IsAuthenticated


from .models import Book, Comment, Rating, UserProfile
from .serializers import (
    RegisterSerializer, UserSerializer,
    BookListSerializer, BookDetailSerializer,
    CommentSerializer, RatingSerializer, UserProfileSerializer
)

from rest_framework_simplejwt.views import TokenObtainPairView


# Define the home view
class Home(APIView):
  def get(self, request):
    content = {'message': 'Welcome to the books api home route!'}
    return Response(content)
  

# --------------------------
# Registration endpoint
# --------------------------
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

# --------------------------
# Book endpoints
# --------------------------
class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all().order_by("-created_at")
    permission_classes = [permissions.AllowAny]

    def get_serializer_class(self):
        if self.action == "list":
            return BookListSerializer
        return BookDetailSerializer

    def list(self, request, *args, **kwargs):
        qs = self.get_queryset()
        # search and filtering
        q = request.query_params.get("search")
        author = request.query_params.get("author")
        if q:
            qs = qs.filter(title__icontains=q) | qs.filter(author__icontains=q)
        if author:
            qs = qs.filter(author__icontains=author)
        page = self.paginate_queryset(qs)
        if page is not None:
            serializer = BookListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = BookListSerializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["get"], url_path="comments")
    def comments(self, request, pk=None):
        book = self.get_object()
        qs = Comment.objects.filter(book=book).order_by("-created_at")
        serializer = CommentSerializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated], url_path="comments")
    def add_comment(self, request, pk=None):
        book = self.get_object()
        serializer = CommentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user, book=book)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=400)

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated], url_path="rate")
    def rate(self, request, pk=None):
        book = self.get_object()
        rating_val = int(request.data.get("rating", 0))
        if not 1 <= rating_val <= 5:
            return Response({"error": "Rating must be 1..5"}, status=400)
        rating_obj, created = Rating.objects.update_or_create(
            book=book, user=request.user, defaults={"rating": rating_val}
        )
        # recompute aggregates
        ratings = list(Rating.objects.filter(book=book).values_list('rating', flat=True))
        book.ratings_count = len(ratings)
        book.average_rating = sum(ratings)/len(ratings) if ratings else 0
        book.save()
        return Response({"average_rating": book.average_rating, "ratings_count": book.ratings_count})

# --------------------------
# Profile endpoints
# --------------------------
class MeProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = get_object_or_404(UserProfile, user=request.user)
        serializer = UserProfileSerializer(profile)
        response_data = serializer.data
        return Response(response_data)

    def patch(self, request):
        profile = get_object_or_404(UserProfile, user=request.user)
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)
