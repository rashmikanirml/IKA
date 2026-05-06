# IKA Gem Marketplace - Quick Start Guide

## 🎯 One-Command Setup (Windows)

### Prerequisites
- Node.js 18+ (Download from [nodejs.org](https://nodejs.org/))
- PostgreSQL (Either local installation or [PostgreSQL Atlas](https://www.postgresql.org/) or [Neon](https://neon.tech/))
- Git (Optional but recommended)

### Step 1: Initial Setup (Run once)

Open PowerShell in the project root (`e:\IKA`) and run:

```powershell
npm run install-all
```

This will install dependencies for both backend and frontend.

### Step 2: Configure Environment Variables

#### Backend Configuration

1. Navigate to `backend` folder:
```powershell
cd backend
```

2. Create `.env` file from template:
```powershell
Copy-Item .env.example .env
```

3. Edit `.env` with your values:
```
DATABASE_URL=postgresql://localhost:5432/ika-marketplace
PORT=5000
NODE_ENV=development
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRE=7d
STRIPE_SECRET_KEY=sk_test_your_stripe_key
STRIPE_PUBLIC_KEY=pk_test_your_stripe_key
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
FRONTEND_URL=http://localhost:3000
```

#### Frontend Configuration

1. Navigate to `frontend` folder:
```powershell
cd ../frontend
```

2. Create `.env` file:
```powershell
Copy-Item .env.example .env
```

3. Edit `.env`:
```
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLIC_KEY=pk_test_your_stripe_key
```

### Step 3: Start Development

From the root directory (`e:\IKA`), run:

```powershell
npm run dev
```

This starts both backend and frontend in development mode:
- **Backend**: http://localhost:5000 (API server)
- **Frontend**: http://localhost:3000 (React app)

## 🚀 Individual Server Startup

### Start Backend Only
```powershell
cd backend
npm run dev
# Server runs on http://localhost:5000
```

### Start Frontend Only
```powershell
cd frontend
npm run dev
# App runs on http://localhost:3000
```

## 📊 Available Commands

### Root Commands
```powershell
npm run install-all      # Install all dependencies
npm run dev             # Start both frontend & backend
npm run dev:backend     # Start backend only
npm run dev:frontend    # Start frontend only
npm run build           # Build for production
npm run test            # Run all tests
```

### Backend Commands
```powershell
cd backend

npm run dev             # Start with nodemon (auto-reload)
npm start              # Start production server
npm run test           # Run tests
```

### Frontend Commands
```powershell
cd frontend

npm run dev            # Start Vite dev server
npm run build          # Build for production
npm run preview        # Preview production build
npm run lint           # Run ESLint
```

## 🗄️ Database Setup

### Using PostgreSQL Locally

1. **Install PostgreSQL** from [postgresql.org](https://www.postgresql.org/download/)

2. **Create a database**:
```sql
CREATE DATABASE ika_marketplace;
```

3. **Verify connection**:
```bash
psql -U postgres -d ika_marketplace
```

### Using PostgreSQL Cloud (Neon)

1. Go to [Neon](https://neon.tech)
2. Create a free account
3. Create a project
4. Get your connection string from the Neon dashboard
5. Update `.env` with your connection string:
```
DATABASE_URL=postgresql://user:password@host.neon.tech/database?sslmode=require
```

## 🔑 Getting API Keys

### Stripe
1. Go to [stripe.com](https://stripe.com)
2. Create a test account
3. Get your test keys from the dashboard
4. Add them to `.env`

### Cloudinary
1. Go to [cloudinary.com](https://cloudinary.com)
2. Sign up free
3. Get your API credentials from the dashboard
4. Add them to `.env`

## 📱 Testing the Application

### API Health Check
```
GET http://localhost:5000/api/health
```

### Frontend
Open browser: `http://localhost:3000`

You should see:
- IKA header with gem icon
- Sample gem listings
- Navigation menu

## 🔍 Troubleshooting

### Port Already in Use
If port 5000 or 3000 is already in use:

```powershell
# Kill process using port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change PORT in backend/.env
```

### MongoDB Connection Error
- Check if PostgreSQL is running
- Verify connection string in `.env`
- Check PostgreSQL username/password if using Neon or Atlas

### Dependencies Installation Error
```powershell
# Clear npm cache
npm cache clean --force

# Reinstall
npm run install-all
```

### Hot Reload Not Working
- Restart dev server
- Clear browser cache (Ctrl+Shift+Del)
- Check if file changes are detected

## 📚 Project Files Reference

```
IKA/
├── backend/src/
│   ├── index.js              # Main server file
│   ├── models/               # Database schemas
│   ├── routes/               # API endpoints
│   ├── middleware/           # Auth, validation
│   ├── controllers/          # Business logic
│   └── config/               # Configuration
│
├── frontend/src/
│   ├── pages/                # Page components
│   ├── components/           # Reusable components
│   ├── store/                # State management
│   ├── utils/                # Helper functions
│   └── App.jsx               # Main app component
│
├── README.md                 # Full documentation
└── QUICK_START.md           # This file
```

## 🎓 Next Steps

1. **Backend Development**: Build API endpoints in `backend/src/routes/`
2. **Frontend Development**: Create components in `frontend/src/components/`
3. **Database**: Define and test models in `backend/src/models/`
4. **Authentication**: Implement auth flow
5. **Testing**: Add tests before deploying

## 📞 Support

- Check the main [README.md](./README.md) for full documentation
- Review error messages in console for debugging
- Check MongoDB/Stripe documentation for integration issues

## ✅ Verification Checklist

- [ ] Node.js installed (check with `node -v`)
- [ ] MongoDB running or Atlas connected
- [ ] Backend `.env` file created
- [ ] Frontend `.env` file created
- [ ] All dependencies installed (`npm run install-all`)
- [ ] Backend starts without errors (`npm run dev:backend`)
- [ ] Frontend starts without errors (`npm run dev:frontend`)
- [ ] Can access http://localhost:3000 in browser

---

**Happy coding! 🚀 Start with `npm run dev` from the root directory.**
