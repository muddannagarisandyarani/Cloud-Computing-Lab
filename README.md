# Cloud Computing Lab Portal

A full-stack academic Cloud Computing Lab Portal built with **React + Vite**, **Node.js + Express**, and **MongoDB Atlas**.

## Project Structure

- `frontend/` — React + Vite single-page application (Student Profile, Home, Modules, Experiments)
- `backend/` — Express REST API, Mongoose models, and Multer file/PDF upload storage

## Prerequisites

- Node.js (v18+ recommended)
- A **MongoDB Atlas** cluster and connection string (`MONGODB_URI`)

## Setup & Running Locally

### 1. Configure Backend Environment

Open `backend/.env` and set your MongoDB Atlas connection string:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/cloud_computing_lab?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

### 2. Start Backend Server

```powershell
cd backend
npm install
npm run dev
```

The API server runs at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 3. Start Frontend Application

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
