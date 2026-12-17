# Installation Instructions

## Prerequisites
- Node.js v16 or higher
- npm v8 or higher
- MongoDB v5 or higher

## Installation Steps

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### 3. Configure Environment Variables
Create `backend/.env` file with:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/foodDonationDB
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
```

### 4. Start MongoDB
Ensure MongoDB is running on port 27017.

### 5. Start the Application

Option A - Run separately:
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd ../frontend
npm start
```

Option B - Run both together:
```bash
cd ..
npm run dev
```

The backend will be available at http://localhost:5000
The frontend will be available at http://localhost:3000

## Seed Sample Data (Optional)
```bash
cd backend
npm run seed
```

## Test Users
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@foodplatform.com | password123 |
| Donor | john@gmail.com | password123 |
| Recipient | shelter@community.org | password123 |