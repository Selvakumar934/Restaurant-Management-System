# Restaurant Management System

A full-stack restaurant management system built with **Node.js**, **Express**, **MongoDB**, **React**, **Ant Design**, and **Redux Toolkit**.

## Features

### 🍽️ Core Features
- **Menu Management** - Categories, menu items with images, nutritional info, dietary filters
- **Order Management** - Dine-in, takeaway, delivery orders with real-time status tracking
- **Table Booking** - Online table reservations with availability checking
- **Kitchen Display** - Real-time kitchen order queue with priority management
- **Inventory Management** - Stock tracking, low-stock alerts, supplier management
- **Billing & Payments** - Invoice generation, payment processing, refunds
- **Staff Management** - Employee profiles, attendance, performance tracking
- **Customer Management** - Profiles, order history, loyalty points
- **Feedback System** - Customer ratings, reviews, management responses
- **Reports & Analytics** - Sales reports, dashboards with charts

### 🔐 Security
- JWT authentication with refresh token rotation
- Role-based access control (8 roles)
- Password hashing with bcrypt
- Rate limiting and Helmet security headers
- CORS configuration
- Input validation and sanitization

### 🚀 Real-time Features
- Socket.io for live order updates
- Real-time kitchen queue
- Instant table status updates
- Push notifications

### 🎨 Frontend
- React 19 with Vite
- Ant Design v5 with Tailwind CSS
- Redux Toolkit state management
- React Router v7 with lazy loading
- Recharts for data visualization
- Responsive design with dark mode support
- QR code generation for tables

## Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (access + refresh tokens)
- **Real-time:** Socket.io
- **File Upload:** Multer + Cloudinary
- **Payments:** Stripe
- **Email:** Nodemailer
- **Logging:** Winston
- **Security:** Helmet, CORS, Rate Limiting

### Frontend
- **Framework:** React 19
- **Build Tool:** Vite
- **UI Library:** Ant Design v5
- **Styling:** Tailwind CSS
- **State Management:** Redux Toolkit
- **Routing:** React Router v7
- **HTTP Client:** Axios
- **Charts:** Recharts
- **Real-time:** Socket.io Client

## Project Structure

```
restaurant-management-system/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   │   ├── common/        # Loader, SearchBar, Pagination, ErrorBoundary
│   │   │   ├── dashboard/     # SummaryCards, RevenueChart, OrdersChart
│   │   │   └── layout/        # MainLayout, Navbar, Sidebar
│   │   ├── pages/             # Page components (lazy loaded)
│   │   │   ├── admin/         # Admin dashboard, users, tables, orders, inventory, staff, reports, settings
│   │   │   ├── auth/          # Login, Register, ForgotPassword
│   │   │   ├── billing/       # Billing dashboard
│   │   │   ├── customer/      # Customer dashboard, orders, booking, feedback, profile
│   │   │   └── kitchen/       # Kitchen dashboard
│   │   ├── redux/             # Redux store and slices
│   │   ├── services/          # API service modules
│   │   ├── hooks/             # Custom hooks (useAuth, useSocket)
│   │   ├── routes/            # Route configuration
│   │   ├── constants/         # Constants and role definitions
│   │   ├── App.jsx            # Root component
│   │   └── main.jsx           # Entry point
│   └── package.json
├── server/                    # Express backend
│   ├── config/                # DB config, logger, env
│   ├── controllers/           # Route handlers (10 controllers)
│   ├── middleware/            # Auth, error, validation, upload, rate limiter
│   ├── models/                # 15 Mongoose models
│   ├── routes/                # 12 route files
│   ├── services/              # Email, Socket, Cloudinary, Stripe services
│   ├── seed/                  # Seed data
│   ├── utils/                 # AppError, API response, helpers
│   ├── app.js                 # Express app setup
│   └── server.js              # Server entry point
└── package.json
```

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

```bash
cd server
npm install
npm run seed    # Populate database with demo data
npm run dev     # Start dev server on port 5000
```

### Frontend Setup

```bash
cd client
npm install
npm run dev     # Start dev server on port 5173
```

### Environment Variables

Create `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/restaurant_db
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
REFRESH_TOKEN_SECRET=your_refresh_secret
REFRESH_TOKEN_EXPIRES_IN=30d
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
CORS_ORIGIN=http://localhost:5173
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_WS_URL=http://localhost:5000
```

## API Endpoints

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /register | Register new user |
| POST | /login | Login user |
| POST | /logout | Logout user |
| POST | /refresh-token | Refresh access token |
| POST | /forgot-password | Send password reset email |
| POST | /reset-password/:token | Reset password |
| GET | /profile | Get user profile |
| PATCH | /profile | Update profile |
| PATCH | /password | Update password |
| GET | /verify-email/:token | Verify email |

### Menu (`/api/v1/menu`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Get all menu items |
| GET | /featured | Get featured items |
| GET | /category/:id | Get by category |
| GET | /:id | Get single item |
| POST | / | Create menu item |
| PUT | /:id | Update menu item |
| PATCH | /:id/availability | Toggle availability |
| DELETE | /:id | Delete menu item |

### Orders (`/api/v1/orders`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Get all orders |
| GET | /today | Get today's orders |
| GET | /stats | Order statistics |
| GET | /number/:orderNumber | Get by order number |
| GET | /customer/:customerId | Get customer orders |
| GET | /:id | Get single order |
| POST | / | Create order |
| PATCH | /:id/status | Update order status |
| POST | /:id/cancel | Cancel order |

### Bookings (`/api/v1/bookings`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Get all bookings |
| GET | /availability | Check table availability |
| GET | /today | Today's bookings |
| GET | /:id | Get single booking |
| POST | / | Create booking |
| PATCH | /:id/status | Update booking status |
| POST | /:id/cancel | Cancel booking |

### Kitchen (`/api/v1/kitchen`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Get kitchen queue |
| GET | /:id | Get kitchen order |
| PATCH | /:orderId/items/:itemId | Update item status |
| POST | /:id/accept | Accept order |
| POST | /:id/complete | Complete order |

### Inventory (`/api/v1/inventory`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Get all items |
| GET | /low-stock | Get low stock alerts |
| GET | /stats | Inventory statistics |
| GET | /:id | Get single item |
| POST | / | Create item |
| PUT | /:id | Update item |
| DELETE | /:id | Delete item |
| POST | /:id/movement | Add stock movement |
| GET | /category/:category | Get by category |

### Billing (`/api/v1/billing`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Get all invoices |
| GET | /stats | Billing statistics |
| GET | /order/:orderId | Get by order |
| GET | /:id | Get invoice |
| POST | / | Create invoice |
| POST | /payment | Process payment |
| POST | /refund | Process refund |
| POST | /:id/send-email | Email invoice |

### Staff (`/api/v1/staff`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Get all staff |
| GET | /attendance | Get attendance records |
| GET | /stats | Staff statistics |
| GET | /:id | Get staff member |
| POST | / | Add staff |
| PUT | /:id | Update staff |
| DELETE | /:id | Remove staff |
| POST | /:id/attendance | Mark attendance |

### Admin (`/api/v1/admin`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /dashboard | Admin dashboard data |
| GET | /users | Get all users |
| POST | /users | Create user |
| PATCH | /users/:id | Update user |
| DELETE | /users/:id | Delete user |
| GET | /settings | Get system settings |
| PUT | /settings | Update settings |
| GET | /activity-logs | Get activity logs |

### Reports (`/api/v1/reports`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /dashboard | Dashboard summary |
| GET | /sales | Sales report |
| GET | /inventory | Inventory report |
| GET | /staff | Staff performance |
| GET | /orders | Order analysis |
| GET | /feedback | Feedback analytics |
| GET | /export/:type | Export report (csv/pdf) |

### Feedback (`/api/v1/feedback`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Get all feedback |
| GET | /stats | Feedback statistics |
| GET | /:id | Get single feedback |
| POST | / | Submit feedback |
| POST | /:id/respond | Respond to feedback |
| PATCH | /:id/status | Update status |

### Tables (`/api/v1/tables`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Get all tables |
| GET | /available | Get available tables |
| GET | /:id | Get single table |
| POST | / | Create table |
| PUT | /:id | Update table |
| PATCH | /:id/status | Update status |
| DELETE | /:id | Delete table |

## Role-Based Access

| Role | Permissions |
|------|------------|
| admin | Full system access |
| manager | Operations management (orders, staff, reports) |
| chef | Kitchen order management |
| kitchen_staff | Kitchen order processing |
| waiter | Order taking, table service |
| cashier | Billing, payments |
| inventory_manager | Stock management |
| customer | Order, booking, feedback |

## Docker Setup

```bash
docker-compose up -d
```

## License

MIT
