from django.contrib import admin
from .models import Book, Comment, Rating, UserProfile, ReadBook

# Registrujemo modele da ih vidimo u Django adminu
admin.site.register(Book)
admin.site.register(Comment)
admin.site.register(Rating)
admin.site.register(UserProfile)
admin.site.register(ReadBook)
