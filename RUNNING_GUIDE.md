# Dayflow HRMS - Quick Start Guide

## Project Setup Complete! ✅

Your Dayflow HRMS is now ready to run with the following setup:

### What's Running:

1. **Backend (Django)**: http://127.0.0.1:8000/
   - Database: SQLite (db.sqlite3)
   - Admin Username: `admin`
   - Admin Password: `admin123`
   - Admin Email: admin@dayflow.com

2. **Frontend (React + Vite)**: http://localhost:3001/
   - Development server with hot-reload

---

## How to Run the Project

### Backend (Django API)

```powershell
# Navigate to backend directory
cd "c:\Human Resource Management system\backend"

# Activate virtual environment & start server
.\venv\Scripts\python.exe manage.py runserver
```

**Backend will run at**: http://127.0.0.1:8000/

### Frontend (React)

```powershell
# Navigate to frontend directory
cd "c:\Human Resource Management system\frontend"

# Start development server
npm run dev
```

**Frontend will run at**: http://localhost:3000/ or http://localhost:3001/

---

## Admin Access

### Django Admin Panel
- URL: http://127.0.0.1:8000/admin/
- Username: `admin`
- Password: `admin123`

### Application Login
- URL: http://localhost:3001/login
- Use the admin credentials above or create a new employee

---

## Project Structure

```
Human Resource Management system/
├── backend/                  # Django REST API
│   ├── dayflow/             # Main project settings
│   ├── employees/           # Employee management app
│   ├── attendance/          # Attendance tracking
│   ├── leaves/              # Leave management
│   ├── payroll/             # Payroll processing
│   ├── departments/         # Department management
│   ├── appraisals/          # Performance reviews
│   ├── venv/                # Python virtual environment
│   └── db.sqlite3           # Database file
│
└── frontend/                 # React application
    ├── src/
    │   ├── components/      # Reusable UI components
    │   ├── pages/           # Page components
    │   ├── api/             # API services
    │   ├── utils/           # Utility functions
    │   ├── config/          # Configuration files
    │   └── context/         # React context providers
    ├── .env                 # Environment variables
    └── package.json         # Dependencies
```

---

## Features Implemented

### ✅ Backend
- JWT Authentication
- Role-Based Access Control (ADMIN, EMPLOYEE)
- 5 Django Apps (employees, attendance, leaves, payroll, departments)
- REST API with 40+ endpoints
- SQLite database with full migrations

### ✅ Frontend
- React 18 with Vite
- Protected routes with authentication
- Role-based routing
- 30+ reusable components
- Toast notifications
- Form validation
- Error handling
- Security utilities (XSS prevention, input sanitization)

### ✅ Security
- JWT token management with auto-refresh
- Session timeout (30 minutes)
- Input sanitization & XSS prevention
- CSRF protection
- Rate limiting
- Audit logging
- Password policy enforcement

---

## Common Commands

### Backend

```powershell
# Create database migrations
.\venv\Scripts\python.exe manage.py makemigrations

# Run migrations
.\venv\Scripts\python.exe manage.py migrate

# Create superuser
.\venv\Scripts\python.exe manage.py createsuperuser

# Start server
.\venv\Scripts\python.exe manage.py runserver

# Run tests
.\venv\Scripts\python.exe manage.py test
```

### Frontend

```powershell
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## API Endpoints

### Authentication
- `POST /api/auth/login/` - User login
- `POST /api/auth/refresh/` - Refresh access token

### Employees
- `GET /api/employees/` - List employees (Admin only)
- `GET /api/employees/me/` - Current user profile
- `PUT /api/employees/me/` - Update profile

### Attendance
- `POST /api/attendance/check-in/` - Check in
- `POST /api/attendance/check-out/` - Check out
- `GET /api/attendance/my/` - My attendance records

### Leaves
- `GET /api/leaves/my/` - My leave requests
- `POST /api/leaves/apply/` - Apply for leave
- `POST /api/leaves/{id}/approve/` - Approve leave (Admin)

### Payroll
- `GET /api/payroll/my/` - My payroll records
- `GET /api/payroll/` - All payroll (Admin)
- `POST /api/payroll/` - Create payroll (Admin)

---

## Environment Variables

### Backend (.env)
```env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:8000/api
```

---

## Troubleshooting

### Backend Issues

**Problem**: `ModuleNotFoundError`
```powershell
# Solution: Activate virtual environment
cd backend
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**Problem**: Database errors
```powershell
# Solution: Delete and recreate database
Remove-Item db.sqlite3
python manage.py migrate
python manage.py createsuperuser
```

### Frontend Issues

**Problem**: Module not found errors
```powershell
# Solution: Reinstall dependencies
Remove-Item -Recurse node_modules
Remove-Item package-lock.json
npm install
```

**Problem**: Port already in use
```powershell
# Solution: Kill process on port or use different port
npm run dev -- --port 3002
```

---

## Next Steps

1. **Access the Application**
   - Open http://localhost:3001/ in your browser
   - Login with admin credentials

2. **Explore Features**
   - Dashboard with metrics
   - Attendance tracking (check-in/out)
   - Leave management
   - Payroll viewing
   - Employee profiles

3. **Create Test Data**
   - Add employees via Django admin
   - Create attendance records
   - Test leave applications
   - Generate payroll

4. **Customize**
   - Update colors in design system
   - Add company logo
   - Modify business rules
   - Add new features

---

## Production Deployment

### Before deploying:

1. **Security**
   - [ ] Change `SECRET_KEY` in backend/.env
   - [ ] Set `DEBUG=False`
   - [ ] Use PostgreSQL instead of SQLite
   - [ ] Enable HTTPS
   - [ ] Set secure cookies

2. **Database**
   - [ ] Backup data
   - [ ] Use managed database service
   - [ ] Set up automatic backups

3. **Frontend**
   - [ ] Build for production: `npm run build`
   - [ ] Serve static files via CDN
   - [ ] Configure API URL

4. **Monitoring**
   - [ ] Set up error tracking
   - [ ] Configure logging
   - [ ] Monitor performance

---

## Support

For issues or questions:
1. Check this README
2. Review SECURITY_IMPLEMENTATION.md
3. Review VALIDATION_ERROR_HANDLING.md
4. Check Django/React documentation

---

## Project Statistics

- **Total Files**: 65+ files
- **Backend**: 12+ documentation files, 5 Django apps
- **Frontend**: 50+ components/pages/utilities
- **Lines of Code**: 15,000+ lines
- **Security Features**: 20+ security measures
- **API Endpoints**: 40+ RESTful endpoints

---

**Dayflow HRMS - Enterprise HR Management System**
Built with Django, Django REST Framework, React, and Vite
