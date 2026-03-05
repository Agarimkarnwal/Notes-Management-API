# Notes Management API

A backend API for creating and managing personal notes, featuring basic authentication and role-based access control.

## Features
- **Authentication**: JWT-based login, registration, and refresh tokens.
- **Notes Management**: Create, read, update, and delete individual notes.
- **Role-Based Access Control**:
  - `USER`: Can only manage their own notes.
  - `ADMIN`: Can view any user's note, get all notes in the system, and delete any note.
- **Search & Pagination**: Note listings support `page`, `limit`, and `search` (by title) queries.
- **Data Validation**: Request payload validation using `zod`.
- **Documentation**: OpenAPI/Swagger documentation included.
- **Database**: PostgreSQL with Prisma ORM.

## Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [Docker](https://www.docker.com/) and docker-compose (for running PostgreSQL easily)

### 1. Clone & Install Dependencies
\`\`\`bash
npm install
\`\`\`

### 2. Environment Variables
Copy `.env.example` to `.env` and adjust values if necessary (e.g. JWT secrets).
\`\`\`bash
cp .env.example .env
\`\`\`

### 3. Start PostgreSQL via Docker
\`\`\`bash
docker-compose up -d db
\`\`\`

### 4. Database Schema Setup (Prisma)
Generate the Prisma Client and push the schema to the database:
\`\`\`bash
npx prisma generate
npx prisma db push
\`\`\`

### 5. Run the Server
**Development Mode:**
\`\`\`bash
npm run dev
\`\`\`
The server will start on `http://localhost:3000`.

**Production Build:**
\`\`\`bash
npm run build
npm start
\`\`\`

## API Documentation (Swagger)
Once the server is running, visit the interactive API documentation at:
**[http://localhost:3000/api/docs](http://localhost:3000/api/docs)**

## Example API Requests

### 1. Register a User
\`\`\`bash
curl -X POST http://localhost:3000/api/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{"username": "johndoe", "password": "securepassword123"}'
\`\`\`

### 2. Login
\`\`\`bash
curl -X POST http://localhost:3000/api/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username": "johndoe", "password": "securepassword123"}'
\`\`\`
*Save the `accessToken` from the response for the following requests.*

### 3. Create a Note
\`\`\`bash
curl -X POST http://localhost:3000/api/notes \\
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>" \\
  -H "Content-Type: application/json" \\
  -d '{"title": "My First Note", "content": "This is the content of the note"}'
\`\`\`

### 4. Get Notes (with pagination & search)
\`\`\`bash
curl -X GET "http://localhost:3000/api/notes?page=1&limit=5&search=First" \\
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>"
\`\`\`

### 5. Admin - View All Notes
*Requires an Admin user (change the role manually in the DB for testing, or write a dedicated script).*
\`\`\`bash
curl -X GET "http://localhost:3000/api/admin/notes" \\
  -H "Authorization: Bearer <ACCESS_TOKEN_OF_ADMIN>"
\`\`\`
