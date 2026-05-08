# Mental Health App

## Folder Structure
- `frontend/` - Contains the HTML UI templates, CSS, and JS to integrate with the backend.
- `backend/` - Node.js Express server.
  - `controllers/` - API route handling logic
  - `middleware/` - JWT auth middleware
  - `routes/` - Express routing definitions
  - `services/` - External or complex logic (e.g. mock AI responses)
- `database/` - MySQL database schema

## How to Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Setup database:
   - Make sure MySQL is running on your machine.
   - Run the script located in `database/schema.sql` to setup the database `mental_health_app` and required tables.
   - Update `backend/.env` with your DB credentials if they differ from the default (`root` / `password: ''`).
3. Start the server:
   ```bash
   npm start
   ```
4. Access the App:
   - Navigate to `http://localhost:3000/index.html` or `http://localhost:3000/auth.html` in your browser.
