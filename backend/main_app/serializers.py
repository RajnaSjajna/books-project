from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Book, Comment, Rating, UserProfile, ReadBook
from django.contrib.auth.password_validation import validate_password

# --------------------------
# User serializers
# --------------------------

class UserSerializer(serializers.ModelSerializer):
    greeting = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ("id", "username", "email", "first_name", "last_name", "greeting")
        read_only_fields = ("id", "greeting")  # Prevent modification
    
    def get_greeting(self, obj):
        """Return personalized greeting"""
        name = obj.first_name if obj.first_name else obj.username
        return f"Hi, {name}"


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, 
        required=True,
        min_length=8,
        validators=[validate_password]  # Django password validation
    )
    password2 = serializers.CharField(write_only=True, required=True)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ("username", "email", "password", "password2")
    
    def validate(self, attrs):
        """Validate registration data"""
        # Check if passwords match
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Passwords don't match."})
        
        # Check if email already exists
        if User.objects.filter(email=attrs['email']).exists():
            raise serializers.ValidationError({"email": "Email already exists."})
        
        # Check if username already exists
        if User.objects.filter(username=attrs['username']).exists():
            raise serializers.ValidationError({"username": "Username already exists."})
        
        return attrs
    
    def create(self, validated_data):
        """Create user with hashed password"""
        # Remove password2 (confirmation field)
        validated_data.pop('password2')
        
        # Create user with properly hashed password
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"]  # Password gets hashed here
        )
        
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