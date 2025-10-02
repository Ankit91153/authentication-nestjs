# Authentication API - NestJS

A comprehensive authentication system built with NestJS, MongoDB, and JWT tokens. This API provides complete user authentication functionality including registration, email verification, login, password management, and secure token handling.

## Features

- **User Registration & Email Verification** - Secure signup with OTP-based email verification
- **Authentication & Authorization** - JWT-based access and refresh token system
- **Password Management** - Change password, forgot password, and reset functionality
- **Token Security** - Token blacklisting and refresh token rotation
- **Input Validation** - Comprehensive DTO validation with custom validators
- **Error Handling** - Global exception filter with structured error responses
- **Response Transformation** - Consistent API response format
- **API Documentation** - Complete Swagger/OpenAPI documentation with interactive UI

## Tech Stack

- **Framework**: NestJS (Node.js)
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: class-validator & class-transformer
- **Password Hashing**: bcrypt
- **Documentation**: Swagger/OpenAPI 3.0
- **Environment**: dotenv configuration

## Project Architecture

### Directory Structure

```
src/
├── auth/                    # Authentication module
│   ├── dto/                # Data Transfer Objects
│   │   ├── signup.dto.ts
│   │   ├── signin.dto.ts
│   │   ├── verifyEmail.dto.ts
│   │   ├── forgotPassword.dto.ts
│   │   ├── resetPassword.dto.ts
│   │   └── changePassword.dto.ts
│   ├── schemas/            # MongoDB schemas
│   │   ├── auth.schema.ts
│   │   └── blockedToken.schema.ts
│   ├── utility/            # Helper functions
│   │   ├── generateTokens.util.ts
│   │   └── otp.util.ts
│   ├── auth.controller.ts  # Route handlers
│   ├── auth.service.ts     # Business logic
│   ├── auth.guard.ts       # JWT authentication guard
│   └── auth.module.ts      # Module configuration
├── common/                 # Shared utilities
│   ├── customeValidator/   # Custom validation decorators
│   ├── filters/           # Exception filters
│   └── interceptors/      # Response interceptors
├── app.controller.ts       # Root controller
├── app.service.ts         # Root service
├── app.module.ts          # Root module
└── main.ts               # Application entry point
```

## API Endpoints

### Authentication Routes (`/auth`)

| Method | Endpoint                       | Description                   | Auth Required |
| ------ | ------------------------------ | ----------------------------- | ------------- |
| POST   | `/auth/signup`                 | Register new user             | ❌            |
| POST   | `/auth/signin`                 | User login                    | ❌            |
| POST   | `/auth/verify-email`           | Verify email with OTP         | ❌            |
| POST   | `/auth/forgot-password`        | Request password reset        | ❌            |
| POST   | `/auth/forgot-password-verify` | Verify OTP for password reset | ❌            |
| POST   | `/auth/reset-password`         | Reset password                | ❌            |
| POST   | `/auth/refresh-token`          | Refresh access token          | ❌            |
| GET    | `/auth/profile`                | Get user profile              | ✅            |
| POST   | `/auth/change-password`        | Change password               | ✅            |
| GET    | `/auth/sign-out`               | Logout user                   | ✅            |

### Root Routes

| Method | Endpoint | Description  |
| ------ | -------- | ------------ |
| GET    | `/`      | Health check |

## API Documentation (Swagger)

This project includes comprehensive Swagger/OpenAPI documentation that provides:

- **Interactive API Explorer** - Test all endpoints directly from the browser
- **Complete Schema Documentation** - Detailed request/response models
- **Authentication Testing** - Built-in JWT token management
- **Request/Response Examples** - Sample data for all endpoints
- **Error Response Documentation** - Complete error handling examples

### Accessing Swagger UI

Once the application is running, you can access the Swagger documentation at:

**🔗 [http://localhost:3000/api/docs](http://localhost:3000/api/docs)**

### Swagger Features

#### 🔐 Authentication Testing
- Click "Authorize" button in Swagger UI
- Enter your JWT token in format: `Bearer <your-token>`
- Test protected endpoints directly from the interface

#### 📋 API Categories
- **Authentication** - All auth-related endpoints (signup, signin, password management)
- **Profile** - User profile management endpoints  
- **Health** - Application health check endpoint

#### 📊 Schema Documentation
All request and response schemas are fully documented including:
- **User Schema** - Complete user model with all fields
- **Token Schema** - JWT token structure and refresh token handling
- **Error Schema** - Standardized error response format
- **DTO Schemas** - All Data Transfer Objects with validation rules

#### 🧪 Testing Workflow
1. **Register a new user** using `/auth/signup`
2. **Verify email** with the OTP from `/auth/verify-email`
3. **Copy the access token** from the response
4. **Click "Authorize"** and paste the token
5. **Test protected endpoints** like `/auth/profile`

### Swagger Configuration

The Swagger setup includes:
- **Bearer Authentication** - JWT token support
- **Persistent Authorization** - Tokens remain active during session
- **Organized Tags** - Endpoints grouped by functionality
- **Detailed Descriptions** - Comprehensive endpoint documentation
- **Example Responses** - Sample success and error responses

## Authentication Flow Charts

### 1. User Registration Flow

```mermaid
graph TD
    A[POST /auth/signup] --> B{Email exists?}
    B -->|Yes & Verified| C[Return: Email already exists]
    B -->|Yes & Unverified| D[Delete existing user]
    B -->|No| E[Hash password]
    D --> E
    E --> F[Generate 6-digit OTP]
    F --> G[Save user with OTP & expiry]
    G --> H[Return: Registration success + OTP]

    H --> I[POST /auth/verify-email]
    I --> J{Valid OTP?}
    J -->|No| K[Return: Invalid/Expired OTP]
    J -->|Yes| L[Mark email as verified]
    L --> M[Generate JWT tokens]
    M --> N[Save refresh token hash]
    N --> O[Return: Verification success + tokens]
```

### 2. User Login Flow

```mermaid
graph TD
    A[POST /auth/signin] --> B{User exists?}
    B -->|No| C[Return: Invalid credentials]
    B -->|Yes| D{Password valid?}
    D -->|No| C
    D -->|Yes| E[Generate JWT tokens]
    E --> F[Hash & save refresh token]
    F --> G[Return: Login success + tokens]
```

### 3. Password Reset Flow

```mermaid
graph TD
    A[POST /auth/forgot-password] --> B{User exists & verified?}
    B -->|No| C[Return: User not found/unverified]
    B -->|Yes| D[Generate 6-digit OTP]
    D --> E[Save OTP with 10min expiry]
    E --> F[Return: OTP sent + OTP]

    F --> G[POST /auth/forgot-password-verify]
    G --> H{Valid OTP?}
    H -->|No| I[Return: Invalid/Expired OTP]
    H -->|Yes| J[Clear OTP fields]
    J --> K[Return: OTP verified]

    K --> L[POST /auth/reset-password]
    L --> M[Hash new password]
    M --> N[Update user password]
    N --> O[Return: Password reset success]
```

### 4. Token Refresh Flow

```mermaid
graph TD
    A[POST /auth/refresh-token] --> B{Valid refresh token?}
    B -->|No| C[Return: Invalid token]
    B -->|Yes| D{Token blacklisted?}
    D -->|Yes| C
    D -->|No| E{Token matches DB hash?}
    E -->|No| C
    E -->|Yes| F[Generate new tokens]
    F --> G[Blacklist old refresh token]
    G --> H[Save new refresh token hash]
    H --> I[Return: New tokens]
```

### 5. Protected Route Access Flow

```mermaid
graph TD
    A[Protected Route Request] --> B[AuthGuard activated]
    B --> C{Bearer token present?}
    C -->|No| D[Return: 401 Unauthorized]
    C -->|Yes| E{Valid JWT signature?}
    E -->|No| D
    E -->|Yes| F{Token blacklisted?}
    F -->|Yes| D
    F -->|No| G[Extract user from payload]
    G --> H[Attach user to request]
    H --> I[Continue to route handler]
```

## Data Models

### User Schema

```typescript
{
  email: string (unique, required)
  password: string (hashed, select: false)
  name?: string
  isEmailConfirmed: boolean (default: false)
  otp?: string (select: false)
  otpExpiry?: Date (select: false)
  refreshToken?: string (hashed, select: false)
  createdAt: Date
  updatedAt: Date
}
```

### Blocked Token Schema

```typescript
{
  token: string (required)
  type: 'access' | 'refresh' (required)
  userId?: ObjectId (ref: User)
  expiresAt: Date (required, TTL index)
  createdAt: Date
  updatedAt: Date
}
```

## Request/Response Flow

### Global Request Processing

```mermaid
graph TD
    A[Incoming Request] --> B[Validation Pipe]
    B --> C{Valid DTO?}
    C -->|No| D[AllExceptionsFilter]
    C -->|Yes| E[AuthGuard if protected]
    E --> F{Authorized?}
    F -->|No| D
    F -->|Yes| G[Controller Method]
    G --> H[Service Logic]
    H --> I{Success?}
    I -->|No| D
    I -->|Yes| J[TransformInterceptor]
    J --> K[Formatted Response]

    D --> L[Error Response Format]
    K --> M[Success Response Format]
```

### Response Formats

#### Success Response

```json
{
  "success": true,
  "data": {
    /* response data */
  },
  "message": "Operation successful",
  "timestamp": "2025-01-10T10:30:00.000Z",
  "path": "/auth/signin"
}
```

#### Error Response

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed",
  "errors": ["Email is required", "Password must be at least 8 characters"],
  "timestamp": "2025-01-10T10:30:00.000Z",
  "path": "/auth/signin"
}
```

## Security Features

### Password Security

- **Bcrypt Hashing**: All passwords hashed with salt rounds (10)
- **Minimum Length**: 8 characters minimum
- **Password Confirmation**: Custom validator ensures password match

### JWT Token Security

- **Access Tokens**: Short-lived (10 minutes default)
- **Refresh Tokens**: Long-lived (7 days default)
- **Token Rotation**: New refresh token on each refresh
- **Token Blacklisting**: Invalidated tokens stored in database
- **Secure Storage**: Refresh tokens hashed in database

### OTP Security

- **6-digit numeric OTP**: Generated using Math.random()
- **Time-limited**: 10-minute expiry
- **Single-use**: Cleared after successful verification

### Request Validation

- **DTO Validation**: class-validator decorators
- **Email Validation**: Proper email format checking
- **Custom Validators**: Password confirmation matching
- **Whitelist**: Only allowed properties accepted

## Environment Variables

Create a `.env` file in the root directory:

```env
# Database
MONGO_URI=mongodb://localhost:27017/authentication

# JWT Configuration
SECRET_KEY=your-super-secret-jwt-key
JWT_ACCESS_EXPIRATION=10m
JWT_REFRESH_EXPIRATION=7d

# Server Configuration
PORT=3000
```

## Installation & Setup

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation Steps

1. **Clone the repository**

```bash
git clone <repository-url>
cd authentication-api
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Start MongoDB**

```bash
# Using MongoDB service
sudo systemctl start mongod

# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

5. **Run the application**

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

6. **Access the API Documentation**

Once the application is running, you can access:
- **API Server**: http://localhost:3000
- **Swagger Documentation**: http://localhost:3000/api/docs

## API Usage Examples

> **💡 Tip**: Instead of using curl commands, you can test all endpoints interactively using the Swagger UI at [http://localhost:3000/api/docs](http://localhost:3000/api/docs)

### 1. User Registration

```bash
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

### 2. Email Verification

```bash
curl -X POST http://localhost:3000/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "otp": "123456"
  }'
```

### 3. User Login

```bash
curl -X POST http://localhost:3000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### 4. Access Protected Route

```bash
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer <access-token>"
```

### 5. Refresh Token

```bash
curl -X POST http://localhost:3000/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<refresh-token>"
  }'
```

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Development Scripts

```bash
# Start in development mode with hot reload
npm run start:dev

# Build the project
npm run build

# Format code with Prettier
npm run format

# Lint code with ESLint
npm run lint

# Start in debug mode
npm run start:debug
```

## Error Handling

The application uses a global exception filter that provides consistent error responses:

- **Validation Errors**: Returns first error per field
- **Authentication Errors**: 401 Unauthorized
- **Authorization Errors**: 403 Forbidden
- **Not Found Errors**: 404 Not Found
- **Server Errors**: 500 Internal Server Error

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

This project is licensed under the MIT License.
