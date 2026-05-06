# ✨ IKA - Gem Marketplace

A modern, full-stack gem marketplace platform built with React and Node.js/Express.

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Development Roadmap](#development-roadmap)
- [API Documentation](#api-documentation)

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18.2
- **Build Tool**: Vite 5.0
- **Styling**: Tailwind CSS 3.3
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Routing**: React Router DOM

### Backend
- **Runtime**: Node.js (18+)
- **Framework**: Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Payment**: Stripe
- **Image Upload**: Cloudinary
- **Validation**: Express Validator

## ✨ Features

### Current (MVP Phase)
- [ ] User Authentication (Sign up, Login, JWT)
- [ ] Gem Listings & Search
- [ ] Gem Details Page with Reviews
- [ ] Shopping Cart
- [ ] Checkout & Payment (Stripe)
- [ ] User Profile & Order History
- [ ] Seller Dashboard
- [ ] Admin Panel

### Phase 2 (Coming)
- [ ] Advanced Search & Filters
- [ ] Wishlist Feature
- [ ] Email Notifications
- [ ] Real-time Chat with Sellers
- [ ] Gem Certification Verification
- [ ] Analytics Dashboard
- [ ] Mobile App (React Native)

## 📁 Project Structure

```
IKA/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Page components
│   │   ├── store/            # Zustand stores
│   │   ├── utils/            # Utility functions
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── package.json
│   └── .env.example
│
├── backend/                  # Express backend
│   ├── src/
│   │   ├── models/           # MongoDB schemas
│   │   │   ├── User.js
│   │   │   ├── Gem.js
│   │   │   ├── Order.js
│   │   │   ├── Cart.js
│   │   │   └── Review.js
│   │   ├── controllers/      # Route handlers
│   │   ├── routes/           # API routes
│   │   ├── middleware/       # Custom middleware
│   │   ├── config/           # Configuration files
│   │   └── index.js          # Entry point
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
│
├── README.md                 # This file
└── .git/
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- MongoDB running locally or Atlas connection
- npm or yarn package manager

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with your configuration
# MONGODB_URI=your_mongo_connection
# JWT_SECRET=your_secret_key
# STRIPE_SECRET_KEY=your_stripe_key

# Start development server
npm run dev
# Server runs on http://localhost:5000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with API URL
# VITE_API_URL=http://localhost:5000/api
# VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key

# Start development server
npm run dev
# App runs on http://localhost:3000
```

## 📅 Development Roadmap

### Phase 1: Core Foundation (Week 1-2)
- [x] Project setup and structure
- [ ] Database schemas (Models)
- [ ] Authentication API (Register, Login, JWT)
- [ ] User profile endpoints
- [ ] Basic frontend layout

### Phase 2: Gems Management (Week 3-4)
- [ ] Create gem listings (Seller)
- [ ] Display gems (Buyer)
- [ ] Search & filter functionality
- [ ] Gem detail pages
- [ ] Image upload integration

### Phase 3: Shopping & Payments (Week 5-6)
- [ ] Shopping cart (Add, Remove, Update)
- [ ] Checkout flow
- [ ] Stripe payment integration
- [ ] Order management
- [ ] Payment confirmation

### Phase 4: User Features (Week 7-8)
- [ ] User profiles
- [ ] Order history
- [ ] Reviews & ratings
- [ ] Seller dashboard
- [ ] Basic admin panel

### Phase 5: Polish & Deployment (Week 9-10)
- [ ] Email notifications
- [ ] Error handling & validation
- [ ] Performance optimization
- [ ] Security audit
- [ ] Deploy to cloud (AWS/Heroku/Vercel)

## 🔗 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Health Check
```
GET /health
Response: { status: "IKA Backend is running!", timestamp: "..." }
```

### Endpoints (To be implemented)

#### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `POST /auth/refresh` - Refresh token

#### Gems
- `GET /gems` - List all gems
- `GET /gems/:id` - Get gem details
- `POST /gems` - Create gem (Seller)
- `PUT /gems/:id` - Update gem (Seller)
- `DELETE /gems/:id` - Delete gem (Seller)

#### Cart
- `GET /cart` - Get user cart
- `POST /cart` - Add to cart
- `PUT /cart/:itemId` - Update cart item
- `DELETE /cart/:itemId` - Remove from cart

#### Orders
- `GET /orders` - Get user orders
- `POST /orders` - Create order
- `GET /orders/:id` - Get order details
- `PUT /orders/:id` - Update order status

#### Reviews
- `GET /gems/:id/reviews` - Get gem reviews
- `POST /gems/:id/reviews` - Add review

#### Users
- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update profile
- `GET /users/orders` - Get order history

## 🔐 Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/ika-marketplace
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLIC_KEY=your_stripe_public_key
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key
```

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [Stripe Documentation](https://stripe.com/docs)
- [JWT Guide](https://jwt.io/introduction)

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Submit pull request

## 📝 License

This project is proprietary and confidential.

## 👥 Team

Built with ❤️ for gem lovers worldwide.

---

**Last Updated**: May 6, 2026
