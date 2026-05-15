@echo off
echo Starting Backend Server...
start cmd /k "cd backend && uvicorn main:app --reload"

echo Starting Frontend Server...
start cmd /k "cd frontend && npm run dev"

echo Both servers are starting in separate windows.
