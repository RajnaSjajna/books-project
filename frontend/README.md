
# Books Project - BookHaven


Online Platform for Reading and Tracking Books

## Project Description
This is a simple web application for managing and viewing books. Users can see all available books on the landing page. To view detailed descriptions or comments, users must log in. Authenticated users can also add comments to books.  



## Project Goal:
Create an interactive website where users can read books online, rate them, and exchange recommendations with the community.


## Features

1. Landing Page

Landing page with a grid of book images

Simple navigation bar (Home, Login/Logout)

Grid display of books with cover images

Book search by title, author

User login with token-based authentication

Filtering by genre and author

2. Book Details


### Available to all users (including guests):

Book title

Author

View comments and user reviews


### Available only to registered users:

Add comments or short reviews

Rate the book (1–5 stars)



3. User Account

User registration (username + password)

Login using JWT token-based authentication

Logout

Simple navigation bar: Home, Login/Logout


4. User Profile

List of read books

Save the last read page for each book

View activity history (comments and ratings)


5. Personal Display Settings

Change font style

Change font size

Switch theme (Day/Night mode)


6. Community Interaction

Read comments from other users

Browse community ratings and reviews

Option to give recommendations


## Technologies:

Frontend: React

Backend: Django

Database: MongoDB

Authentication: JWT tokens


## Wireframe (Landing + Book Page)


![alt text](src/images/sl1.png)



## ERD (Entity-Relationship Diagram)

![alt text](src/images/sl2.png)
