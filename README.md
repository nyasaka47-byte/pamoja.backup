# PAMOJA - Business Operating System for Tanzania

🚀 **The Complete Business Operating System for Every Business in Tanzania**

## 📋 Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Usage Guide](#usage-guide)
- [Deployment](#deployment)
- [Contributing](#contributing)

---

## 🎯 Overview

**PAMOJA** is a comprehensive all-in-one business management platform built specifically for Tanzanian businesses. It provides integrated solutions for:

- **Salons & Spas** - Booking management, staff scheduling
- **Retail Shops** - POS system, inventory management
- **E-commerce** - Online store integration, product management
- **Microfinance** - Loan tracking, savings management
- **Service Providers** - Appointment management, invoicing
- **Any Business** - Invoicing, receipts, warranties, analytics

### Vision
**One Login. Many Apps. One Platform.**

---

## ✨ Core Features

### 📱 Multi-Tenant Architecture
- One user can manage multiple businesses
- Isolated data per business
- Role-based access control
- Enterprise-grade security

### 📅 Bookings & Appointments
- Real-time availability calendar
- Automated booking confirmations
- Customer reminders
- Staff scheduling
- Time slot conflict detection
- Booking status tracking

### 💰 Invoicing & Receipts
- Professional invoice generation
- Auto-numbered invoices with custom prefixes
- **QR codes on every document** for easy verification
- **Business branding** - Your logo, not PAMOJA's
- Digital receipts with signatures
- Payment tracking
- Tax calculations
- Multi-currency support (TZS primary)

### 📄 Warranty Management
- Create warranty certificates
- Track warranty periods
- Automatic expiry notifications
- Warranty terms customization
- **QR code certificates** for verification
- Professional warranty documents

### 👥 Customer Management
- Customer profiles
- Contact information
- Purchase history
- Loyalty points tracking
- Customer segmentation

### 📦 Product & Service Management
- Product catalog
- Service duration tracking
- Stock management
- Pricing management
- Cost tracking
- Service categorization

### 📊 AI-Powered Analytics
- Revenue insights & trends
- Customer behavior analysis
- Booking optimization recommendations
- Financial forecasting
- Top-performing services
- Growth rate calculations
- **AI Assistant Chat** - Ask questions, get instant business insights

### 📈 Business Analytics
- Real-time dashboard
- Revenue tracking
- Customer metrics
- Booking statistics
- Monthly reports
- Growth trends
- Export to CSV/PDF

### 🔐 Security & Compliance
- JWT authentication
- Password encryption (bcryptjs)
- Role-based permissions
- Audit logging
- GDPR compliant
- Data encryption
- Secure payment integration

### 💳 Payment Integration
- Stripe support
- Mobile Money (M-Pesa, Tigopesa, Airtel Money)
- Bank transfers
- Cash tracking
- Payment confirmation

---

## 🏗️ Technology Stack

### Backend
```
✅ Runtime: Node.js v16+
✅ Framework: Express.js
✅ Database: PostgreSQL
✅ Caching: Redis
✅ Authentication: JWT
✅ Storage: AWS S3 / Cloud Storage
✅ Email: Nodemailer
✅ Logging: Winston
```

### Frontend
```
✅ Web: React 18 + Vite
✅ Styling: Tailwind CSS (Glass Morphism)
✅ Charts: Recharts
✅ PDFs: jsPDF + html2canvas
✅ QR Codes: qrcode.react
✅ State: Zustand
✅ HTTP: Axios
```

### Mobile
```
✅ Framework: Flutter
✅ State: Provider
✅ PDF: Printing + PDF
✅ QR: qr_flutter
✅ Camera: image_picker
✅ Notifications: flutter_local_notifications
```

### Infrastructure
```
✅ Containerization: Docker
✅ Orchestration: Kubernetes
✅ CI/CD: GitHub Actions
✅ Cloud: AWS / GCP / Azure
✅ Monitoring: Winston Logs
```

---

## 📦 Installation

### Prerequisites
- Node.js v16+ ([Download](https://nodejs.org/))
- PostgreSQL 12+ ([Download](https://www.postgresql.org/))
- Redis 6+ ([Download](https://redis.io/))
- Git ([Download](https://git-scm.com/))
- Flutter SDK (for mobile) ([Download](https://flutter.dev/))

### Backend Setup

```bash
# Clone repository
git clone https://github.com/nyasaka47-byte/pamoja.backup.git
cd pamoja.backup

# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Configure .env with your settings
# DATABASE_URL, JWT_SECRET, STRIPE_KEY, etc.

# Create database
creatdb pamoja_db

# Run migrations/schema
psql pamoja_db < src/db/schema.sql

# Start development server
npm run dev
```

Backend will be running at `http://localhost:5000`

### Frontend Setup

```bash
cd web

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be running at `http://localhost:3000`

### Mobile Setup

```bash
cd mobile

# Install dependencies
flutter pub get

# Run on emulator/device
flutter run
```

---

## 📁 Project Structure

```
pamoja/
├── backend/
│   ├── src/
│   │   ├── config/          # Database & environment
│   │   ├── routes/          # API endpoints
│   │   │   ├── auth.js
│   │   │   ├── business.js
│   │   │   ├── bookings.js
│   │   │   ├── invoices.js
│   │   │   ├── receipts.js
│   │   │   ├── warranties.js
│   │   │   ├── products.js
│   │   │   ├── customers.js
│   │   │   ├── analytics.js
│   │   │   └── ai.js
│   │   ├── middleware/      # Auth, error handling
│   │   ├── utils/           # Logger, helpers
│   │   └── index.js         # Main app
│   ├── db/
│   │   └── schema.sql       # Database schema
│   └── package.json
│
├── web/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── store/           # State management
│   │   ├── index.css        # Styles
│   │   └── App.jsx
│   └── package.json
│
├── mobile/
│   ├── lib/
│   │   ├── screens/         # App screens
│   │   ├── widgets/         # Custom widgets
│   │   ├── services/        # API services
│   │   ├── providers/       # State management
│   │   └── main.dart
│   └── pubspec.yaml
│
└── README.md
```

---

## 🔌 API Documentation

### Base URL
`http://localhost:5000/api`

### Authentication Routes
```
POST   /auth/register              # Register new user
POST   /auth/login                 # Login user
GET    /auth/me                    # Get current user
```

### Business Routes
```
POST   /business                   # Create business
GET    /business                   # List user's businesses
GET    /business/:id               # Get single business
PUT    /business/:id               # Update business
GET    /business/:id/settings      # Get business settings
PUT    /business/:id/settings      # Update business settings
```

### Bookings Routes
```
POST   /bookings                   # Create booking
GET    /bookings/business/:id      # List bookings
GET    /bookings/business/:id/date/:date  # Bookings by date
PUT    /bookings/:id               # Update booking
PUT    /bookings/:id/cancel        # Cancel booking
```

### Invoices Routes
```
POST   /invoices                   # Create invoice
GET    /invoices/business/:id      # List invoices
GET    /invoices/:id               # Get invoice details
PUT    /invoices/:id/status        # Update invoice status
```

### Receipts Routes
```
POST   /receipts                   # Create receipt
GET    /receipts/business/:id      # List receipts
GET    /receipts/:id               # Get receipt details
```

### Warranties Routes
```
POST   /warranties                 # Create warranty
GET    /warranties/business/:id    # List warranties
GET    /warranties/:id             # Get warranty details
PUT    /warranties/:id/deactivate  # Deactivate warranty
```

### Products Routes
```
POST   /products                   # Create product
GET    /products/business/:id      # List products
GET    /products/business/:id/services # List services
PUT    /products/:id               # Update product
```

### Customers Routes
```
POST   /customers                  # Create customer
GET    /customers/business/:id     # List customers
PUT    /customers/:id              # Update customer
```

### Analytics Routes
```
GET    /analytics/business/:id/dashboard    # Dashboard metrics
GET    /analytics/business/:id/monthly      # Monthly analytics
```

### AI Routes
```
POST   /ai/chat                    # Chat with AI assistant
GET    /ai/insights/business/:id   # Get business insights
```

---

## 💡 Usage Guide

### Creating an Invoice

1. Navigate to **Invoices** section
2. Click **New Invoice**
3. Select customer
4. Add line items (description, quantity, price)
5. System auto-calculates tax
6. Add notes and terms
7. Click **Create Invoice**
8. View/Print/Download with **QR code** and business branding

### Creating a Receipt

1. Go to **Receipts** section
2. Click **New Receipt**
3. Select customer
4. Enter payment method (cash, card, mobile money)
5. Enter amount paid
6. Receipt auto-generates with QR code
7. Print or download

### Managing Warranties

1. Navigate to **Warranties**
2. Click **Add Warranty**
3. Enter product name
4. Set warranty period (in days)
5. Add terms & conditions
6. System generates warranty certificate
7. Each certificate includes QR code for verification

### Using AI Assistant

1. Click **AI Assistant** in sidebar
2. Ask questions like:
   - "How are my sales?"
   - "Tell me about my customers"
   - "Show my revenue"
   - "Give me recommendations"
3. Get instant business insights powered by AI

---

## 🚀 Deployment

### Docker

```bash
# Build image
docker build -t pamoja:latest .

# Run container
docker run -p 5000:5000 -e DATABASE_URL=postgresql://... pamoja:latest
```

### Cloud Deployment

**Heroku:**
```bash
git push heroku main
```

**AWS:**
- Use Elastic Beanstalk
- RDS for PostgreSQL
- ElastiCache for Redis
- S3 for file storage

**Google Cloud:**
- Cloud Run for API
- Cloud SQL for PostgreSQL
- Cloud Storage for files

---

## 📱 Key Features Highlight

### 🎨 Beautiful UI
- Glass morphism design
- Responsive layout
- Dark/Light mode ready
- Smooth animations
- Mobile-first approach

### 📄 Smart Documents
- **Every document has QR code** for verification
- **Business branding** - Company logo, address, phone
- **No PAMOJA branding** on printed documents
- Professional PDF generation
- Print-ready receipts (80mm width)
- A4 invoices and warranties

### 🤖 AI Assistant
- Natural language processing
- Revenue analysis
- Customer insights
- Booking recommendations
- Financial forecasting
- Growthrate calculations

### 💻 Full Stack
- Web application (React)
- Mobile apps (Flutter iOS/Android)
- Robust backend (Node.js)
- Scalable database (PostgreSQL)

---

## 🔒 Security

- ✅ JWT authentication
- ✅ Password hashing (bcryptjs)
- ✅ CORS protection
- ✅ SQL injection prevention
- ✅ XSS protection
- ✅ Rate limiting ready
- ✅ Audit logging
- ✅ Data encryption

---

## 📞 Support

- 📧 **Email:** support@pamoja.co.tz
- 💬 **WhatsApp:** +255 XXX XXX XXX
- 🌐 **Website:** www.pamoja.co.tz

---

## 📄 License

MIT License - See LICENSE file

---

## 👥 Contributing

Contributions welcome! Please read CONTRIBUTING.md

---

**Made with ❤️ in Tanzania for Tanzanian Businesses**

🚀 **PAMOJA - The Business Operating System for Tanzania**
