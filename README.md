# Vacation Management Interface

A full-stack application to manage vacation requests, featuring a Requester Interface for employees and a Validator Interface for managers.

## Tech Stack
- **Frontend**: Vue.js 3, Vue Router, Axios
- **Backend**: Node.js (Express), TypeScript, TypeORM
- **Database**: PostgreSQL

## Project Structure
- `backend/`: Node.js API with TypeORM entities and controllers.
- `frontend/`: Vue.js application with a dashboard layout.

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- PostgreSQL database

### Backend Setup
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env` (or update the existing one) with your database credentials:
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=your_postgres_user
   DB_PASSWORD=your_postgres_password
   DB_NAME=vacation_management
   ```
4. Create the database in PostgreSQL:
   ```sql
   CREATE DATABASE vacation_management;
   ```
5. Run the server in development mode:
   ```bash
   npm run dev
   ```
   *Note: TypeORM is set to synchronize automatically, so it will create the tables on start.*

6. Seed initial users (one Requester and one Validator) by making a POST request to:
   `http://localhost:3000/api/users/seed`
   (You can use Postman or curl, or it will be done automatically if you add a button or call it from the frontend).

### Frontend Setup
1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open the app in your browser (usually `http://localhost:5173`).

## Technical Decisions
- **TypeScript on Backend**: Used for better type safety and integration with TypeORM decorators.
- **Vite for Vue**: Chosen for fast development server and modern build tooling.
- **Inspinia-inspired Design**: Used a dark sidebar with green accents to mimic the classic professional dashboard look of Inspinia.

## Known Limitations / Edge Cases
- **Authentication**: There is no actual login/authentication. The Requester view hardcodes `user_id = 1`. In a production app, JWT or session auth would be used.
- **Date Validation**: Basic validation is handled on the backend, but advanced checks (e.g., end date before start date) should be added.
- **No Pagination**: The requests list is not paginated.

## Tests
Basic unit or integration tests can be added using Jest or Supertest. (See `backend/src/tests` if implemented).
Run tests in backend:
```bash
npm test
```
