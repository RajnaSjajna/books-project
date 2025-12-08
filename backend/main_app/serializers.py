from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Book, Comment, Rating, UserProfile, ReadBook

# --------------------------
# User serializers
# --------------------------
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username", "email")

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ("username", "email", "password")

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email")
        )
        user.set_password(validated_data["password"])
        user.save()
        return user

# --------------------------
# Book serializers
# --------------------------
class BookListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = ("id", "title", "author", "short_description",
                  "image_url", "pages", "average_rating", "ratings_count")

class BookDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = "__all__"

# --------------------------
# Comment serializer
# --------------------------
class CommentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Comment
        fields = ("id", "user", "text", "created_at")

# --------------------------
# Rating serializer
# --------------------------
class RatingSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Rating
        fields = ("id", "book", "user", "rating", "created_at")
        read_only_fields = ("user", "created_at")

# --------------------------
# ReadBook serializer (through model)
# --------------------------
class ReadBookSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(source="book.title", read_only=True)

    class Meta:
        model = ReadBook
        fields = ("book", "book_title", "last_read_page", "date")

# --------------------------
# UserProfile serializer
# --------------------------
class UserProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    read_books = ReadBookSerializer(source="readbook_set", many=True, read_only=True)

    class Meta:
        model = UserProfile
        fields = ("user", "read_books", "font", "font_size", "theme")
