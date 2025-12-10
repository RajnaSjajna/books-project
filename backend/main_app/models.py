from django.db import models

# Create your models here.
from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone

# --------------------------
# Book model
# --------------------------
class Book(models.Model):
    title = models.CharField(max_length=400)
    author = models.CharField(max_length=200)
    short_description = models.TextField(blank=True)
    full_description = models.TextField(blank=True)
    image_url = models.URLField(blank=True)
    pages = models.PositiveIntegerField(default=0)
    average_rating = models.FloatField(default=0.0)
    ratings_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"{self.title} — {self.author}"

# --------------------------
# Comment model
# --------------------------
class Comment(models.Model):
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name="comments")
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    text = models.TextField()
    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"Comment by {self.user.username} on {self.book.title}"

# --------------------------
# Rating model
# --------------------------
class Rating(models.Model):
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name="ratings")
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    rating = models.PositiveIntegerField()  # 1..5
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        unique_together = ("book", "user")  # jedan korisnik može ocijeniti knjigu samo jednom

# --------------------------
# UserProfile model
# --------------------------
class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    first_name = models.CharField(max_length=50,null=True)
    bio = models.TextField(blank=True, null=True)
    read_books = models.ManyToManyField(
        Book, through='ReadBook', blank=True
    )  # povezuje korisnika i knjige koje je pročitao
    font = models.CharField(max_length=50, default="serif")
    font_size = models.PositiveIntegerField(default=16)
    theme = models.CharField(max_length=10, default="day")  # day/night

    def __str__(self):
        return f"Profile for {self.user.username}"

# --------------------------
# Through model za read_books
# --------------------------
class ReadBook(models.Model):
    profile = models.ForeignKey(UserProfile, on_delete=models.CASCADE)
    book = models.ForeignKey(Book, on_delete=models.CASCADE)
    last_read_page = models.PositiveIntegerField(default=0)
    date = models.DateTimeField(default=timezone.now)

    class Meta:
        unique_together = ("profile", "book")
