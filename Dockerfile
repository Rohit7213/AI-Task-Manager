# Stage 1: Build the React Frontend
FROM node:18 AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2: Build the FastAPI Backend
FROM python:3.10-slim
WORKDIR /app

# Copy Python requirements and install
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt

# Copy the backend code
COPY backend/ ./backend/

# Copy the built frontend static files from the first stage
COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist

# Expose the port Railway will use (default is usually 8000 or provided via $PORT)
EXPOSE 8000

# Run the FastAPI application using uvicorn
# We must bind to 0.0.0.0 and use the PORT environment variable if Railway provides it, otherwise default to 8000
CMD uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}
