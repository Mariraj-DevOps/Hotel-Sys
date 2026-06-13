
# LuxeStay: Hotel Booking System - Technical Documentation

LuxeStay is a full-stack, state-of-the-art hotel booking management system designed for both guests and administrators. This document provides a deep dive into the system's architecture, data flow, and setup process.

## 🚀 Setup & Installation

### Prerequisites
- **Node.js**: v18 or higher
- **PostgreSQL**: A running instance (local or hosted like Supabase/Render)
- **NPM**: Package manager

### Installation Steps
1. **Clone the Repository**:
   ```bash
   git clone <repository-url>
   cd Hotel-Booking-System
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Environment Configuration**:
   Create a `.env` file in the root directory and add the following:
   ```env
   DATABASE_URL=postgresql://user:password@host:port/dbname?sslmode=require
   SESSION_SECRET=your_super_secret_key_here
   ```

4. **Initialize Database & Seed Data**:
   This unified command handles schema push via Drizzle and populates demo data.
   ```bash
   npm run db:setup
   ```

5. **Start Development Server**:
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:5000`.

---

## 🏗️ System Architecture

LuxeStay follows a modern, decoupled client-server architecture.

### Tech Stack
- **Frontend**: React.js with Vite, Tailwind CSS, and Shadcn UI components. State management is handled by TanStack Query (React Query) and logic via custom hooks.
- **Backend**: Node.js with Express. Authentication is managed via Passport.js with session-based persistence.
- **ORM**: Drizzle ORM provides a type-safe interface to the PostgreSQL database.
- **Database**: PostgreSQL for robust relational data storage.

### Component Relationship
```mermaid
graph TD
    User((User/Admin)) -->|React + Vite| Frontend[Frontend Layer]
    Frontend -->|REST API| Backend[Express Server]
    Backend -->|Passport.js| Auth[Auth Logic]
    Backend -->|Drizzle ORM| DB_Interface[DB Interface]
    DB_Interface -->|SQL| DB[(PostgreSQL)]
```

---

## 🔄 Data Flow Deep Dive

### 1. Authentication Flow (Session-Based)
1. **Login**: Client sends credentials to `/api/auth/login`.
2. **Verification**: Server hashes input password and compares it with the DB record.
3. **Session Creation**: On success, Passport.js creates a session in the `session` table and returns a `connect.sid` cookie.
4. **Persistent Auth**: Subsequent requests include the cookie, which Express-Session uses to reconstruct the `req.user` object.

### 2. Booking Process Sequence
```mermaid
sequenceDiagram
    participant Guest as Guest User
    participant Frontend as React Frontend
    participant Server as Express Server
    participant DB as PostgreSQL

    Guest->>Frontend: Selects Room & Dates
    Frontend->>Server: POST /api/bookings
    Server->>DB: Check Availability (RoomStatus)
    DB-->>Server: Status Data
    alt Available
        Server->>DB: INSERT into bookings
        Server->>DB: UPDATE room status to 'BOOKED'
        DB-->>Server: Success
        Server-->>Frontend: 201 Created
        Frontend-->>Guest: Success Notification
    else Not Available
        Server-->>Frontend: 400 Bad Request (Overbooked)
        Frontend-->>Guest: Error Message
    end
```

### 3. Admin User Management
- **List**: `GET /api/admin/users` fetches all user records.
- **Update**: `PATCH /api/admin/users/:id` allows role escalation or profile corrections.
- **Delete**: `DELETE /api/admin/users/:id` removes user access.

---

## 📂 Core Directory Structure

- `client/src`: React application source.
  - `components/shared`: Reusable UI elements (RoomCard, Navbar, etc.).
  - `pages/admin`: Admin-specific dashboards and management tools.
  - `hooks`: Custom React hooks for API interaction.
- `server`: Express backend logic.
  - `routes.ts`: Definition of all API endpoints.
  - `storage.ts`: Data access layer (Storage Pattern).
  - `auth.ts`: Passport.js configuration.
- `shared`: Shared TypeScript types and Zod schemas (Single Source of Truth).
  - `schema.ts`: Database table definitions.
  - `routes.ts`: API route structure and validation schemas.

---

## 🔐 Security & Persistence
- **Password Hashing**: Utilizes `scrypt` for robust password protection.
- **CSRF Protection**: Native session management with HTTP-only cookies.
- **Type Safety**: End-to-end TypeScript integration ensures data integrity from the DB schema to the UI components.
