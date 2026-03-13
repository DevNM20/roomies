# 🏠 Roomies

A full-stack roommate coordination app for managing chores, groceries, shared expenses, and household communication.


### Setup Instructions (3 terminals)

**Terminal 1 — Database:**
```bash
docker run -d --name roomies-db \
  -e POSTGRES_DB=roomies \
  -e POSTGRES_USER=roomies \
  -e POSTGRES_PASSWORD=roomies \
  -p 5432:5432 \
  postgres:16-alpine
```

**Terminal 2 — Backend:**
```bash
cd backend

# Optional: set Google OAuth
export GOOGLE_CLIENT_ID=your-google-client-id
export GOOGLE_CLIENT_SECRET=your-google-client-secret

mvn spring-boot:run
# API runs on http://localhost:8080
# Swagger UI at http://localhost:8080/swagger-ui.html
```

**Terminal 3 — Frontend:**
```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:5173
```

## Setting Up Google OAuth2

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project → **APIs & Services → Credentials**
3. **Create Credentials → OAuth 2.0 Client ID**
4. Application type: **Web application**
5. Add authorized redirect URI: `http://localhost:8080/api/auth/oauth2/callback/google`
6. Copy the **Client ID** and **Client Secret**
7. Set them as environment variables before starting the backend

> **Note:** Google OAuth is optional. Email/password registration and the demo mode work without it.

## Architecture Overview

The frontend is built in React which shows us the dice roll once chores are selected, login procedure, groceries, expenses, etc. When a user for example adds a grocery item to the list this is when the SpringBoot backend kicks in and receives the request and validates the token and then the backend writes the data into our database (PostgresSQL) . Once the database logs the info the UI will update the changes.

## Design Decisions

I wanted to add a roll dice ooption in the b eginning to add some fun into the app and make the turns as random as possible. The groceries tab will automatically split prices on groceries since that is what I do currently with my roommates so I thought it wa sa great implementation. Another thing that I thought was an important design decision was the board. The board allows us to share when we have guest over and have the date on the app so that everyone in the apartment is aware. 


## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, CSS-in-JS |
| Backend | Spring Boot 3.2, Java 21 |
| Database | PostgreSQL 16 |
| Auth | Spring Security, JWT, Google OAuth2 |
| ORM | Spring Data JPA / Hibernate |
| API Docs | SpringDoc OpenAPI (Swagger) |
| Infra | Docker, Docker Compose |
