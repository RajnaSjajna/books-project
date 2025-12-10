from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Book, Comment, Rating, UserProfile, ReadBook

# --------------------------
# User serializers
# --------------------------
class UserSerializer(serializers.ModelSerializer):
    # OVO JE SERIALIZER ZA DJANGO USER MODEL
    greeting = serializers.SerializerMethodField()
    
    class Meta:
        model = User  # OVO JE BITNO: koristi User model, ne UserProfile
        fields = ("id", "username", "email", "first_name", "last_name", "greeting")
    
    # DODAJTE OVU METODU:
    def get_greeting(self, obj):
        name = obj.first_name if obj.first_name else obj.username
        return f"Hi, {name}"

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
    # greeting treba biti read_only=True
    greeting = serializers.SerializerMethodField(read_only=True)
    
    # Dodajte ova polja za ažuriranje
    first_name = serializers.CharField(source='user.first_name', required=False)
    email = serializers.CharField(source='user.email', required=False)
    
    class Meta:
        model = UserProfile
        fields = ['first_name', 'email', 'theme', 'font_size', 'greeting']
        read_only_fields = ['greeting']  # OVO JE VAŽNO
    
    def update(self, instance, validated_data):
        # Ažuriraj User polja
        user_data = validated_data.pop('user', {})
        if user_data:
            user = instance.user
            for attr, value in user_data.items():
                setattr(user, attr, value)
            user.save()
        
        # Ažuriraj UserProfile polja
        return super().update(instance, validated_data)
    
    def get_greeting(self, obj):
        name = obj.user.first_name if obj.user.first_name else obj.user.username
        return f"Hi, {name}"