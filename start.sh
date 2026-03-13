#!/bin/bash

echo "========================================="
echo "   🏠 Roomies — Local Setup"
echo "========================================="
echo ""

# ─── Check prerequisites ───────────────────
command -v java >/dev/null 2>&1 || { echo "❌ Java 21+ is required. Install it first."; exit 1; }
command -v mvn >/dev/null 2>&1 || { echo "❌ Maven is required. Install it first."; exit 1; }
command -v node >/dev/null 2>&1 || { echo "❌ Node.js is required. Install it first."; exit 1; }

echo "✅ Prerequisites found"
echo ""

# ─── Check for Google OAuth credentials ────
if [ -z "$GOOGLE_CLIENT_ID" ] || [ -z "$GOOGLE_CLIENT_SECRET" ]; then
    echo "⚠️  GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET not set."
    echo "   Google OAuth won't work, but email/password auth will."
    echo "   To enable Google OAuth, run:"
    echo "     export GOOGLE_CLIENT_ID=your-client-id"
    echo "     export GOOGLE_CLIENT_SECRET=your-client-secret"
    echo ""
fi

# ─── Start PostgreSQL via Docker ───────────
echo "🐘 Starting PostgreSQL..."
docker run -d --name roomies-db \
    -e POSTGRES_DB=roomies \
    -e POSTGRES_USER=roomies \
    -e POSTGRES_PASSWORD=roomies \
    -p 5432:5432 \
    postgres:16-alpine 2>/dev/null

if [ $? -ne 0 ]; then
    echo "   PostgreSQL container may already be running, continuing..."
fi

echo "   Waiting for PostgreSQL to be ready..."
sleep 3
echo ""

# ─── Start Backend ─────────────────────────
echo "🚀 Starting Spring Boot backend..."
cd backend
mvn spring-boot:run &
BACKEND_PID=$!
cd ..

echo "   Waiting for backend to start..."
sleep 15
echo ""

# ─── Start Frontend ────────────────────────
echo "🎨 Starting React frontend..."
cd frontend
npm install
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "========================================="
echo "   🏠 Roomies is running!"
echo "========================================="
echo ""
echo "   Frontend:  http://localhost:5173"
echo "   Backend:   http://localhost:8080"
echo "   Swagger:   http://localhost:8080/swagger-ui.html"
echo ""
echo "   Press Ctrl+C to stop everything"
echo ""

# ─── Cleanup on exit ──────────────────────
trap "echo ''; echo 'Shutting down...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; docker stop roomies-db 2>/dev/null; echo 'Done.'" EXIT

wait
