PULSEWORK AI - COMPLETED FRONTEND

FEATURES
- Tasks: GET, POST, PUT and DELETE using the existing Express API.
- Users: add, view, edit and delete using React state (temporary; refresh clears users).
- Simple Tasks / Users navigation.

RUN THE PROJECT WITH DOCKER

1. Make sure Docker Desktop is running and backend/.env is configured.
2. From the project folder, run:
   docker compose up --build -d
3. Open http://localhost:5173.

Backend API runs at http://localhost:3000.
Health check: http://localhost:3000/api/health
Stop the containers with: docker compose down

NOTE
User data is currently stored in React state, so refreshing the page resets users.
