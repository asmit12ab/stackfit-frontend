# StackFit - Fitness Apparel E-commerce Platform

## Overview
StackFit is a comprehensive e-commerce platform specializing in fitness apparel and equipment. The platform features product comparison, store locator, user authentication, and price comparison across multiple e-commerce sites.

## Features

### Frontend
- Responsive design for all device sizes
- Product browsing with filtering and sorting
- Product comparison tool
- Store locator with interactive map
- Wishlist and cart functionality
- User authentication (login/signup)
- Price display in Indian Rupees (₹)
- About Us and Contact Us pages

### Backend (Django)
- User authentication and profile management with MySQL database
- Web scraping functionality for product price comparison across:
  - Flipkart
  - Amazon
  - Myntra
  - Ajio
- RESTful API for frontend integration
- Price history tracking

## Tech Stack

### Frontend
- HTML5
- CSS3
- JavaScript (Vanilla JS)
- Font Awesome for icons

### Backend
- Python 3.9+
- Django 4.2
- Django REST Framework
- MySQL Database
- BeautifulSoup4 and Selenium for web scraping

## Setup Instructions

### Prerequisites
- Python 3.9 or higher
- MySQL Server
- Node.js and npm (for frontend development)

### Backend Setup
1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Create a virtual environment:
   ```
   python -m venv venv
   ```

3. Activate the virtual environment:
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

4. Install dependencies:
   ```
   pip install -r ../requirements.txt
   ```

5. Create MySQL database:
   ```sql
   CREATE DATABASE stackfit_db;
   CREATE USER 'stackfit_user'@'localhost' IDENTIFIED BY 'stackfit_password';
   GRANT ALL PRIVILEGES ON stackfit_db.* TO 'stackfit_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

6. Run migrations:
   ```
   python manage.py makemigrations
   python manage.py migrate
   ```

7. Create a superuser:
   ```
   python manage.py createsuperuser
   ```

8. Start the development server:
   ```
   python manage.py runserver
   ```

### Frontend Setup
1. The frontend is already set up with static HTML, CSS, and JavaScript files.
2. You can serve it using any static file server or simply open the HTML files in a browser for development.

## Project Structure

```
StackFit/
├── backend/               # Django backend
│   ├── manage.py
│   ├── stackfit_backend/  # Main Django project
│   ├── users/             # User authentication app
│   └── scraper/           # Web scraping app
├── css/                   # CSS stylesheets
├── js/                    # JavaScript files
├── pages/                 # HTML pages
├── index.html             # Homepage
└── requirements.txt       # Python dependencies
```

## API Endpoints

### Authentication
- `POST /api/users/register/` - Register a new user
- `POST /api/users/login/` - Login
- `POST /api/users/logout/` - Logout
- `GET /api/users/profile/` - Get user profile
- `PUT /api/users/profile/` - Update user profile

### Product Scraping
- `GET /api/scraper/products/` - List all scraped products
- `GET /api/scraper/products/search/?q=query` - Search products
- `GET /api/scraper/products/{slug}/` - Get product details
- `GET /api/scraper/products/{slug}/price_history/` - Get price history
- `GET /api/scraper/compare/?products=1,2,3` - Compare products

## License
This project is licensed under the MIT License - see the LICENSE file for details.

## Contributors
- [Your Name] - Initial work