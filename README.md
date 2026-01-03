# Dayflow - Human Resource Management System

A modern, production-ready HRMS built with React and Django, featuring comprehensive employee management, attendance tracking, leave management, payroll, and performance appraisals.

## 🚀 Features

### Backend (Django + DRF)
- **Secure Authentication**: JWT-based authentication with refresh tokens
- **Role-Based Access Control**: Admin, HR, Manager, and Employee roles
- **RESTful API**: Complete REST API with filtering, pagination, and search
- **Database Models**:
  - User & Employee management
  - Department hierarchy
  - Attendance tracking with check-in/check-out
  - Leave management with approval workflow
  - Payroll with automated calculations
  - Performance appraisal system with goals

### Frontend (React)
- **Modern UI**: Clean, responsive design with consistent styling
- **Component Architecture**: Reusable components (Button, Card, Input, Modal, Table, Badge)
- **Protected Routes**: Role-based access control
- **State Management**: Context API for authentication
- **Real-time Updates**: API integration with loading states

### Core Modules
1. **Dashboard**: Quick stats and recent activity
2. **Employees**: Complete employee directory with profiles
3. **Departments**: Organizational structure management
4. **Attendance**: Clock in/out with work hours tracking
5. **Leaves**: Request and approval workflow
6. **Payroll**: Salary management with deductions
7. **Appraisals**: Performance reviews with goal tracking

## 📋 Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL 14+

## 🛠️ Installation

### Backend Setup

1. **Navigate to backend directory**:
```bash
cd backend
```

2. **Create virtual environment**:
```bash
python -m venv venv
```

3. **Activate virtual environment**:
```bash
# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

4. **Install dependencies**:
```bash
pip install -r requirements.txt
```

5. **Configure environment**:
```bash
cp .env.example .env
```

Edit `.env` with your database credentials:
```
DB_NAME=dayflow_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
```

6. **Create database**:
```bash
# PostgreSQL
createdb dayflow_db
```

7. **Run migrations**:
```bash
python manage.py makemigrations
python manage.py migrate
```

8. **Create superuser**:
```bash
python manage.py createsuperuser
```

9. **Run development server**:
```bash
python manage.py runserver
```

Backend will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory**:
```bash
cd frontend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Create environment file**:
```bash
# Create .env file
echo "VITE_API_BASE_URL=http://localhost:8000/api" > .env
```

4. **Run development server**:
```bash
npm run dev
```

Frontend will be available at `http://localhost:3000`

## 🎯 Usage

### Login Credentials
After creating a superuser, use those credentials to log in. Default roles:
- **Admin**: Full system access
- **HR**: Employee and HR management
- **Manager**: Team management
- **Employee**: Personal information access

### API Documentation
Visit `http://localhost:8000/admin/` for Django admin panel
API endpoints are available at `http://localhost:8000/api/`

### Key Endpoints
- `POST /api/auth/login/` - User login
- `POST /api/auth/refresh/` - Refresh token
- `GET /api/employees/` - List employees
- `GET /api/employees/me/` - Current employee profile
- `POST /api/attendance/check_in/` - Check in
- `POST /api/attendance/check_out/` - Check out
- `GET /api/leaves/requests/my_leaves/` - My leave requests
- `GET /api/payroll/my_payroll/` - My payroll records
- `GET /api/appraisals/my_appraisals/` - My appraisals

## 🏗️ Project Structure

```
Human Resource Management system/
├── backend/
│   ├── dayflow/              # Django project settings
│   ├── employees/            # Employee & User management
│   ├── departments/          # Department management
│   ├── attendance/           # Attendance tracking
│   ├── leaves/               # Leave management
│   ├── payroll/              # Payroll processing
│   ├── appraisals/           # Performance appraisals
│   ├── manage.py
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── components/       # Reusable UI components
    │   ├── contexts/         # React contexts
    │   ├── pages/            # Page components
    │   ├── utils/            # API utilities
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    └── vite.config.js
```

## 🔐 Security Features

- JWT authentication with access and refresh tokens
- Password validation and hashing
- Role-based permissions
- CORS configuration
- SQL injection prevention (Django ORM)
- XSS protection
- CSRF protection

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop (1024px+)
- Tablet (768px - 1023px)
- Mobile (< 768px)

## 🧪 Testing

### Backend Tests
```bash
cd backend
python manage.py test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📦 Production Deployment

### Backend
1. Set `DEBUG=False` in settings
2. Configure static files: `python manage.py collectstatic`
3. Use production WSGI server (Gunicorn)
4. Set up PostgreSQL
5. Configure HTTPS
6. Set strong SECRET_KEY

### Frontend
1. Build production bundle: `npm run build`
2. Serve from `dist/` directory
3. Configure reverse proxy (Nginx)

## 🤝 Contributing

This is a demonstration project. For production use:
1. Add comprehensive tests
2. Implement additional validation
3. Add email notifications
4. Implement file uploads
5. Add reporting features
6. Enhance security measures

## 📄 License

This project is for demonstration purposes.

## 👨‍💻 Developer

Built as a production-ready HRMS demonstration showcasing:
- Modern React patterns
- Django best practices
- RESTful API design
- Secure authentication
- Clean architecture
- Responsive UI/UX

## 🐛 Known Issues

- Pagination needs frontend implementation
- Some forms need enhanced validation
- Report generation to be implemented
- Email notifications pending

## 🔄 Future Enhancements

- [ ] Email notifications
- [ ] Advanced reporting
- [ ] Document management
- [ ] Calendar integration
- [ ] Mobile app
- [ ] Real-time notifications
- [ ] Advanced analytics
- [ ] Export to PDF/Excel

---

**Note**: This is a demonstration project. For production deployment, ensure proper security audits, testing, and environment configuration.
