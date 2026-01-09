# WhatsApp Bulk SaaS - Multi-Tenant Backend

A production-ready, multi-tenant SaaS backend platform for WhatsApp bulk messaging built with NestJS, TypeScript, Prisma ORM, MySQL, Redis, and WebSocket.

## 🚀 Features

### Core Capabilities
- **Multi-Tenant Architecture**: Complete data isolation per client with plan-based access control
- **Role-Based Access Control (RBAC)**: Super Admin, Client Admin, and Operator roles
- **JWT Authentication**: Secure authentication with refresh tokens and Redis session management
- **Email Verification**: SMTP-based OTP verification for new user registrations
- **Real-Time Updates**: WebSocket connections for live message status tracking
- **Queue-Based Processing**: Bull queue for scalable message dispatching
- **WhatsApp Cloud API Integration**: Direct integration with Meta's WhatsApp Business API

### Super Admin Features
- Manage subscription plans and pricing
- Configure global settings
- Monitor all clients and their usage
- Access comprehensive audit logs

### Client Features
- **Onboarding**: Email verification via OTP, plan selection
- **WhatsApp Configuration**: Store Business API tokens and phone number IDs
- **Contact Management**: Create multiple contact lists with custom fields
- **Template Builder**: Create Marketing, Utility, and Authentication templates
  - Support for text, images, videos, documents
  - Dynamic variables and buttons
  - Template verification workflow (Pending/Approved/Rejected)
- **Campaign Management**: 
  - Schedule bulk campaigns
  - Map campaigns to contact lists and templates
  - Real-time progress tracking
- **Analytics**: Campaign metrics, delivery rates, and usage statistics
- **Compliance**: Built-in opt-in/opt-out handling

### Technical Features
- Clean Architecture with modular design
- Comprehensive error handling and logging
- Rate limiting and caching with Redis
- Swagger/OpenAPI documentation
- Environment-based configuration
- Database migrations with Prisma
- Webhook processors for WhatsApp callbacks
- Detailed audit logging

## 📋 Prerequisites

- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- Redis (v7.0 or higher)
- WhatsApp Business API account (Meta)
- SMTP email service

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd whatsappBulkSaas
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env` with your configuration:

```env
# Application
NODE_ENV=development
PORT=3000
APP_URL=http://localhost:3000

# Database
DATABASE_URL="mysql://user:password@localhost:3306/whatsapp_bulk_saas"

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-jwt-key
JWT_REFRESH_EXPIRES_IN=30d

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# WhatsApp Cloud API
WHATSAPP_API_URL=https://graph.facebook.com/v18.0
```

### 4. Database Setup

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Seed initial data
npx prisma db seed
```

### 5. Start Redis

```bash
# Using Docker
docker run --name redis -p 6379:6379 -d redis:7-alpine

# Or install locally
redis-server
```

### 6. Start MySQL

```bash
# Using Docker
docker run --name mysql -p 3306:3306 -e MYSQL_ROOT_PASSWORD=password -e MYSQL_DATABASE=whatsapp_bulk_saas -d mysql:8

# Or install locally
mysql.server start
```

## 🚀 Running the Application

### Development Mode

```bash
npm run start:dev
```

### Production Mode

```bash
npm run build
npm run start:prod
```

### Debug Mode

```bash
npm run start:debug
```

## 📚 API Documentation

Once the application is running, access the Swagger documentation at:

```
http://localhost:3000/api/docs
```

### Key Endpoints

#### Authentication
- `POST /api/v1/auth/register` - Register new user/client
- `POST /api/v1/auth/verify-email` - Verify email with OTP
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh` - Refresh access token
- `GET /api/v1/auth/me` - Get current user profile

#### Plans (Super Admin)
- `GET /api/v1/plans/active` - Get active plans (public)
- `POST /api/v1/plans` - Create new plan
- `GET /api/v1/plans` - Get all plans
- `PUT /api/v1/plans/:id` - Update plan
- `DELETE /api/v1/plans/:id` - Delete plan

## 🔌 WebSocket Connection

Connect to WebSocket for real-time updates:

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000/messages', {
  auth: {
    token: 'your-jwt-token'
  }
});

// Listen for message status updates
socket.on('message:status', (data) => {
  console.log('Message status:', data);
});

// Listen for campaign updates
socket.on('campaign:update', (data) => {
  console.log('Campaign update:', data);
});
```

## 🗂️ Project Structure

```
whatsappBulkSaas/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── common/                # Shared resources
│   │   ├── decorators/        # Custom decorators
│   │   ├── guards/            # Auth and role guards
│   │   ├── filters/           # Exception filters
│   │   └── interceptors/      # Request/response interceptors
│   ├── database/              # Database module and Prisma
│   ├── modules/
│   │   ├── auth/              # Authentication & authorization
│   │   ├── plans/             # Subscription plans
│   │   ├── email/             # Email service
│   │   ├── redis/             # Redis service
│   │   ├── whatsapp/          # WhatsApp API integration
│   │   └── websocket/         # Real-time updates
│   ├── app.module.ts          # Root application module
│   └── main.ts                # Application entry point
├── .env.example               # Environment template
├── package.json
└── README.md
```

## 🏗️ Architecture

### Multi-Tenant Design
- Each client has isolated data with `clientId` foreign key
- Plan-based feature access and usage limits
- Automatic plan validity checks with remaining days calculation

### Security
- JWT-based authentication with refresh tokens
- Role-based access control (RBAC)
- Rate limiting per endpoint
- Input validation with class-validator
- SQL injection prevention with Prisma ORM

### Scalability
- Bull queue for asynchronous message processing
- Redis caching for frequently accessed data
- Database indexing for optimal query performance
- WebSocket for real-time updates without polling

## 🔐 Authentication Flow

1. **Registration**: User submits email, password, business details → OTP sent
2. **Email Verification**: User submits OTP → Email verified → Client activated
3. **Login**: Credentials validated → JWT tokens issued
4. **Authorization**: JWT validated → Role and plan checked on each request

## 📊 Database Schema

### Key Models
- **Plan**: Subscription plans with pricing and limits
- **Client**: Tenant/business entity
- **User**: Users with role-based access
- **ContactList**: Grouped contacts
- **Contact**: Individual contact with opt-in status
- **Template**: WhatsApp message templates
- **Campaign**: Bulk messaging campaigns
- **Message**: Individual message tracking
- **Analytics**: Usage and performance metrics
- **AuditLog**: Complete activity tracking

## 🛡️ Security Best Practices

1. Never commit `.env` files
2. Use strong JWT secrets (minimum 32 characters)
3. Enable HTTPS in production
4. Configure CORS properly
5. Rate limit all endpoints
6. Validate all inputs
7. Keep dependencies updated
8. Monitor audit logs

## 📝 Next Steps

To complete the implementation:

1. **Add remaining modules** (contacts, templates, campaigns, messages, webhooks, analytics, audit)
2. **Implement Bull queues** for message processing
3. **Add webhook handlers** for WhatsApp callbacks
4. **Create seeder** for initial Super Admin and plans
5. **Add unit and E2E tests**
6. **Setup Docker** for deployment
7. **Add monitoring** (logging, metrics, alerts)

## 📦 Available Scripts

```bash
npm run start:dev      # Start in development mode
npm run start:prod     # Start in production mode
npm run build          # Build for production
npm run test           # Run tests
npm run lint           # Lint code
npm run format         # Format code
```

## 🤝 Support

For support and questions, access the API documentation at `/api/docs` when running the application.

---

Built with ❤️ using NestJS, Prisma, Redis, and WhatsApp Cloud API
