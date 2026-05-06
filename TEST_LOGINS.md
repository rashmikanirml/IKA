# 🔐 IKA Test Login Credentials

## Test User Accounts

| Email | Password | Name | Role |
|-------|----------|------|------|
| john@example.com | password123 | John Doe | Buyer |
| jane@example.com | password123 | Jane Smith | Buyer |
| mike@example.com | password123 | Mike Johnson | Buyer |
| sarah@example.com | password123 | Sarah Williams | Buyer |
| admin@example.com | password123 | Admin User | Buyer |

## How to Test

### 1. **Login to Frontend**
- Go to: http://localhost:3000/login
- Enter any email and password from above
- Click "Sign In"

### 2. **Login to Backend (API)**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "buyer"
  }
}
```

### 3. **Test Protected Routes**

**Get Current User:**
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Get User Profile:**
```bash
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Feature Testing

### 🛒 Cart Testing
1. Login with any test account
2. Go to Home and browse gems
3. Add gems to cart
4. Go to Cart page to view and manage items

### 👤 Profile Testing
1. After login, click on your name in header
2. Update profile information
3. Change password functionality available

### 👨‍💼 Seller Testing
1. Login and go to profile
2. Click "Apply for Seller" button
3. Fill in store information
4. After approval, access seller dashboard

## Database Reset
If you need to reset all test accounts:
```bash
# Delete the database and restart backend
rm -r backend/data  # or use your Neon dashboard
npm run dev        # Backend will auto-sync
```

## API Endpoints Quick Reference

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login and get token
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Gems (Products)
- `GET /api/gems` - List all gems
- `GET /api/gems/:id` - Get gem details
- `POST /api/gems` - Create gem (seller only)
- `PUT /api/gems/:id` - Update gem (seller only)
- `DELETE /api/gems/:id` - Delete gem (seller only)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add to cart
- `PUT /api/cart/:gemId` - Update quantity
- `DELETE /api/cart/:gemId` - Remove from cart
- `DELETE /api/cart` - Clear cart

### Orders
- `GET /api/orders` - Get user's orders
- `POST /api/orders` - Create order from cart
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id` - Update order status

### Users
- `GET /api/users/profile` - Get profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/change-password` - Change password
- `POST /api/users/apply-seller` - Apply for seller

## Notes
- All passwords are: `password123`
- Tokens expire in 7 days
- Use Bearer token in Authorization header for protected routes
- Frontend automatically stores token in localStorage
