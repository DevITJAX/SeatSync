# SeatSync — Movie Reservation System

A production-grade REST API for movie ticket reservations built with **Go**, **Gin**, **GORM**, and **MySQL**.

## Features

- **User Authentication** — JWT-based signup/login with bcrypt password hashing
- **Role-Based Access Control** — Admin and regular user roles with middleware enforcement
- **Movie Management** — Full CRUD for movies with genre categorization (admin only)
- **Showtime Scheduling** — Create/manage showtimes with auto-generated theater seats
- **Seat Reservation** — Reserve specific seats with transactional row-level locking to prevent overbooking
- **Reservation Management** — View, cancel upcoming reservations; admins see all
- **Admin Reporting** — Revenue tracking, capacity utilization per showtime/movie

## Quick Start

### Prerequisites
- Go 1.21+
- MySQL 8.0+

### Setup

1. **Create the MySQL database:**
```sql
CREATE DATABASE seatsync CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. **Configure environment:**
```bash
cp .env.example .env
# Edit .env with your MySQL credentials
```

3. **Run the server:**
```bash
go run cmd/server/main.go
```

The server starts on `http://localhost:8080`. An admin user is auto-seeded:
- **Email:** `admin@seatsync.com`
- **Password:** `admin123`

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login, get JWT |

### Movies (public read, admin write)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/movies?genre=` | List movies |
| GET | `/api/movies/:id` | Get movie + showtimes |
| POST | `/api/movies` | Create movie 🔒 |
| PUT | `/api/movies/:id` | Update movie 🔒 |
| DELETE | `/api/movies/:id` | Delete movie 🔒 |

### Showtimes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/movies/:id/showtimes?date=` | List showtimes |
| POST | `/api/movies/:id/showtimes` | Create showtime 🔒 |
| PUT | `/api/showtimes/:id` | Update showtime 🔒 |
| DELETE | `/api/showtimes/:id` | Delete showtime 🔒 |

### Seats
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/showtimes/:id/seats` | View seats + availability 🔑 |

### Reservations
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/reservations` | Reserve seats 🔑 |
| GET | `/api/reservations` | My reservations 🔑 |
| DELETE | `/api/reservations/:id` | Cancel reservation 🔑 |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List all users 🔒 |
| PATCH | `/api/users/:id/role` | Update user role 🔒 |
| GET | `/api/admin/reservations` | All reservations 🔒 |
| GET | `/api/admin/reports` | Revenue & capacity 🔒 |

🔑 = Requires authentication &nbsp; 🔒 = Requires admin role

## Project Structure

```
SeatSync/
├── cmd/server/main.go          # Entry point
├── internal/
│   ├── config/config.go        # Environment config
│   ├── database/
│   │   ├── database.go         # GORM MySQL connection
│   │   └── seed.go             # Admin seeder
│   ├── middleware/
│   │   ├── auth.go             # JWT middleware
│   │   └── admin.go            # Admin role check
│   ├── models/                 # Data models + DTOs
│   ├── services/               # Business logic
│   ├── handlers/               # HTTP handlers
│   └── router/router.go        # Route definitions
├── .env                        # Configuration
└── go.mod
```
