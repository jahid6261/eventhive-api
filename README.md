# EventHive – Event & Ticket Booking Platform

EventHive is a RESTful API for managing events and booking tickets. Users can register as attendees or organizers. Organizers can manage events, and users can book and cancel tickets.

## Technologies Used
- Node.js
- TypeScript
- Express.js
- PostgreSQL
- JWT Authentication
- bcrypt
- tsup

## Features
- User Registration and Login
- JWT Authentication
- Role-Based Authorization (RBAC)
- Create, Update, View and Delete Events
- Search Events
- Book Event Tickets
- View Booking History
- Cancel Bookings
- Automatic Seat Availability Management
- Automatic Ticket Price Calculation
- PostgreSQL Transactions

## Project Structure

```text
EventHive/
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   ├── index.ts
│   │   └── initDb.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── global.middleware.ts
│   ├── modules/
│   │   ├── auth/
│   │   ├── events/
│   │   └── bookings/
│   ├── types/
│   │   └── index.ts
│   ├── app.ts
│   └── server.ts
├── .env
├── package.json
└── tsconfig.json
```

## Installation

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd EventHive
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables

Create a `.env` file:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

### 4. Run the Project

Development:

```bash
npm run dev
```

Production:

```bash
npm run build
npm start
```

## API Endpoints

Base URL: `/api/v1`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register User |
| POST | `/auth/login` | Login User |

### Events

| Method | Endpoint | Description |
|---|---|---|
| POST | `/events` | Create Event |
| GET | `/events` | Get All Events |
| GET | `/events/:id` | Get Single Event |
| PATCH | `/events/:id` | Update Event |
| DELETE | `/events/:id` | Delete Event |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/bookings` | Book Tickets |
| GET | `/bookings` | Get My Bookings |
| PATCH | `/bookings/:id/cancel` | Cancel Booking |

## Authentication

Protected routes require a JWT token:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## Author

**Jahid Alam**

- GitHub: https://github.com/jahid6261

---

**EventHive – Simplifying Event Management and Ticket Booking.**