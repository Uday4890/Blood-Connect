# BloodConnect - Cloud-Based Blood Bank Management System

## Project Overview
BloodConnect is a comprehensive cloud-hosted system to manage blood donors, blood groups, and inventory across locations. The system enables real-time tracking of blood availability and expiry, location-based donor-recipient matching, and secure access for hospitals, donors, and administrators.

## Table of Contents
- [Features](#features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Endpoints](#api-endpoints)
- [Database Models](#database-models)
- [Security](#security)
- [Deployment](#deployment)

## Features
- ✅ Real-time blood inventory tracking
- ✅ Location-based donor matching
- ✅ Automated notifications
- ✅ User authentication and authorization
- ✅ Emergency request handling
- ✅ Admin dashboard with analytics
- ✅ Mobile-friendly interface
- ✅ Geolocation services
- ✅ Blood expiry tracking
- ✅ Donor verification system

## Architecture
The system follows a three-tier cloud-based design:

### 1. Presentation Layer:
- Web application for hospitals, blood banks, and admins
- Mobile application for donors and patients

### 2. Application Layer:
- API Gateway managing requests
- Authentication & Authorization Service securing user access
- Blood Inventory Management Service handling real-time blood stock data
- Donor Matching & Notification Service performing location-based matching and alerts
- Emergency Request Service managing urgent blood needs and communication

### 3. Data Layer:
- Relational database (PostgreSQL) storing donor records, blood inventories, and transactions
- Cache layer (Redis) for session and quick data access
- Object storage (AWS S3) for documents and certificates

## Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Databases**: MongoDB (user data), PostgreSQL (inventory data)
- **Authentication**: JWT with refresh tokens
- **Security**: bcrypt for password hashing
- **Real-time**: Socket.IO
- **File Storage**: AWS S3

### Frontend
- **Framework**: React.js
- **Styling**: Material-UI
- **State Management**: React Context API
- **Routing**: React Router
- **HTTP Client**: Axios

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Cloud**: AWS (EC2, RDS, S3)
- **Database**: MongoDB, PostgreSQL
- **Caching**: Redis

## Project Structure
```
blood-bank-system/
├── backend/                 # Backend API server
│   ├── controllers/         # Request handlers
│   ├── models/             # Database models
│   ├── routes/             # API route definitions
│   ├── services/           # Business logic
│   ├── middleware/         # Authentication and validation
│   ├── utils/              # Utility functions
│   ├── server.js           # Main server file
│   └── package.json        # Dependencies
├── frontend/               # React frontend
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── utils/          # Utility functions
│   │   ├── App.js          # Main app component
│   │   └── index.js        # Entry point
│   └── package.json        # Dependencies
├── mobile/                 # React Native mobile app
├── docs/                   # Documentation
│   └── architecture.md     # System architecture
├── Dockerfile              # Backend Dockerfile
├── docker-compose.yml      # Multi-container orchestration
└── README.md               # This file
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- Docker and Docker Compose
- MongoDB (for development) or Docker

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd blood-bank-system
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

4. Set up environment variables:
```bash
# In backend directory
cp .env.example .env
# Edit .env with your configuration
```

5. Start the development server:
```bash
# Using Docker Compose (recommended)
docker-compose up --build

# Or run separately
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Authenticate user and get token
- `GET /api/auth/me` - Get current user info

### Donors
- `GET /api/donors` - Get all donors with filters
- `GET /api/donors/my` - Get current donor profile
- `POST /api/donors` - Create or update donor profile
- `POST /api/donors/donation-complete` - Mark donation as complete
- `POST /api/donors/available` - Mark donor as available

### Inventory
- `GET /api/inventory` - Get blood inventory with filters
- `GET /api/inventory/:bloodGroup` - Get specific blood group inventory
- `POST /api/inventory/add` - Add blood units to inventory
- `POST /api/inventory/remove` - Remove blood units from inventory
- `GET /api/inventory/alerts` - Get inventory alerts

### Emergency Requests
- `GET /api/emergency` - Get emergency requests with filters
- `POST /api/emergency` - Create an emergency request
- `PUT /api/emergency/:id` - Update an emergency request
- `GET /api/emergency/nearby/:id` - Find nearby donors for a request
- `POST /api/emergency/match/:id` - Match donors to an emergency request
- `POST /api/emergency/notify/:id` - Send notifications to matched donors

## Database Models

### User Model
- Basic user information (name, email, password, role)
- Location data with geospatial indexing
- Profile information including blood group, donation history

### Donor Model
- Reference to user account
- Blood group and medical information
- Verification status and availability
- Donation history and eligibility dates

### Blood Inventory Model
- Blood group and quantity tracking
- Individual unit tracking with collection/expiration dates
- Location-based inventory management
- Minimum/maximum thresholds for alerts

### Emergency Request Model
- Patient and hospital information
- Required blood group and quantity
- Urgency level and required by date
- Location and status tracking
- Matched donors and fulfillment tracking

## Security

### Authentication & Authorization
- JWT-based authentication with refresh tokens
- Role-based access control (donor, hospital, admin)
- Password hashing with bcrypt
- Input validation and sanitization

### Data Protection
- AES encryption for sensitive data
- HTTPS for secure communication
- Secure headers and CORS configuration
- Rate limiting to prevent abuse

## Deployment

### Docker Deployment
The application is containerized for easy deployment:

```bash
# Build and start all services
docker-compose up --build

# Run in detached mode
docker-compose up -d --build

# Stop services
docker-compose down
```

### Cloud Deployment (AWS)
1. Set up EC2 instances for application servers
2. Configure RDS for PostgreSQL and DocumentDB for MongoDB
3. Set up S3 buckets for file storage
4. Configure load balancer and auto-scaling
5. Deploy using CI/CD pipeline

## Testing

Unit and integration tests are implemented using Jest and Supertest:
```bash
# Run backend tests
cd backend
npm test

# Run frontend tests
cd frontend
npm test
```

## Contributing
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Project Outcome / Deliverables
- ✅ Fully functional cloud-hosted blood bank management web platform
- ✅ Real-time blood inventory tracking with automated expiration monitoring
- ✅ Location-based donor-recipient matching and notification system
- ✅ Secure user authentication and data encryption
- ✅ Comprehensive admin dashboard with reporting and analytics
- ✅ API integrations for interoperability with hospital systems
- ✅ Technical documentation including system design and deployment guides
- ✅ Testing and validation reports ensuring system reliability