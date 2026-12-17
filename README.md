# Community Food Donation and Redistribution Platform

A complete platform that connects food donors with charitable organizations to reduce food wastage and support communities in need.

## Features

### User Roles

1. **Food Donor** - Restaurants, hostels, supermarkets, and individuals can:
   - Register and manage their profile
   - Publish available food donations
   - Enter food details, category, quantity, and pickup location
   - Set availability periods
   - View and manage donation requests
   - Schedule pickups and confirm handovers
   - View donation history

2. **Recipient Organization** - Charities and nonprofits can:
   - Register and submit verification documents
   - Search and filter available donations
   - Request food donations
   - Schedule pickups
   - Confirm food collection
   - View collection history

3. **Administrator** - Admins can:
   - Verify recipient organizations
   - Monitor all donations and requests
   - Manage users and organizations
   - Handle complaints
   - Generate reports and statistics

## Technology Stack

- **Frontend**: React.js, HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: JWT, bcryptjs
- **UI**: Responsive design with modern components

## Project Structure

```
community-food-donation/
├── backend/
│   ├── src/
│   │   ├── config/           # Configuration files
│   │   ├── controllers/      # Route controllers
│   │   ├── middleware/       # Authentication middleware
│   │   ├── models/           # Mongoose models
│   │   ├── routes/           # API routes
│   │   ├── utils/            # Utility functions
│   │   └── index.js
│   ├── server.js             # Server entry point
│   ├── package.json
│   └── .env.example          # Environment template
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── dashboards/       # Role-based dashboards
│   │   ├── pages/            # Page components
│   │   ├── context/          # React context
│   │   ├── utils/            # API utilities
│   │   ├── App.js
│   │   └── index.js
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   └── .env                  # Frontend environment
├── database/
│   └── schema.md             # Database schema documentation
├── docs/
│   └── README.md             # This file
└── package.json
```

## Installation Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm (v8 or higher)
- MongoDB (v5 or higher)

### Setup

1. **Open Terminal in Project Directory**
   ```bash
   cd "c:/Users/KARTHIK/OneDrive/Desktop/community food donation"
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Configure Environment Variables**

   Create `backend/.env` file:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/foodDonationDB
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRE=7d
   ```

5. **Start MongoDB**
   ```bash
   mongod --dbpath /data/db
   ```
   Or use MongoDB Compass (GUI) and start the service.

## Running the Application

### Start Backend Server
```bash
cd backend
npm run dev
```
The backend server will run on `http://localhost:5000`

### Start Frontend Development Server
```bash
cd frontend
npm start
```
The frontend will run on `http://localhost:3000`

### Run Both Simultaneously (Recommended)
From the root directory:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register as donor or recipient
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Donations
- `GET /api/donations` - Get all donations (filters available)
- `GET /api/donations/:id` - Get single donation
- `POST /api/donations` - Create donation (donor only)
- `PUT /api/donations/:id` - Update donation (donor only)
- `DELETE /api/donations/:id` - Delete donation (donor only)
- `GET /api/donations/my-donations` - Get my donations (donor only)

### Requests
- `POST /api/requests` - Create donation request (recipient only)
- `GET /api/requests/my-requests` - Get my requests (recipient only)
- `GET /api/requests/received` - Get received requests (donor only)
- `PUT /api/requests/:id/approve` - Approve request (donor only)
- `PUT /api/requests/:id/reject` - Reject request (donor only)
- `POST /api/requests/:id/schedule-pickup` - Schedule pickup (recipient only)

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get single category

### Admin
- `GET /api/admin/stats` - Get dashboard statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/donors` - Get all donors
- `GET /api/admin/organizations` - Get all organizations
- `PUT /api/admin/organizations/:id/verify` - Verify organization
- `PUT /api/admin/organizations/:id/reject` - Reject organization
- `GET /api/admin/donations` - Get all donations
- `DELETE /api/admin/donations/:id` - Remove donation
- `GET /api/admin/reports/donations` - Get donation reports

## Database Schema

See [database/schema.md](database/schema.md) for complete schema documentation.

### Collections

1. **Users** - Authentication and role management
2. **Donors** - Donor profiles
3. **RecipientOrganizations** - Recipient org profiles
4. **FoodDonations** - Food donation listings
5. **DonationRequests** - Request records
6. **PickupSchedules** - Pickup scheduling
7. **FoodCategories** - Food type categories
8. **Complaints** - User complaints
9. **Notifications** - In-app notifications
10. **DonationHistory** - Historical records
11. **Admin** - Administrator profiles
12. **FoodSafetyChecks** - Safety verification

## Food Categories

1. Cooked Food
2. Fruits
3. Vegetables
4. Packaged Food
5. Bakery Items
6. Dairy Products
7. Groceries
8. Other Edible Food

## Donation Status Flow

```
Available → Requested → Approved → Pickup Scheduled → Collected → Completed
                ↓           ↓              ↓            ↑
              Rejected    Rejected        Cancelled   Expired
```

## Testing the Application

### Sample Test Users

Use these credentials to test:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@foodplatform.com | password123 |
| Donor | john@gmail.com | password123 |
| Donor | sarah@gmail.com | password123 |
| Recipient | shelter@community.org | password123 |
| Recipient | foodbank@nonprofit.org | password123 |

### Seed Sample Data
```bash
cd backend
npm run seed
```

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Role-based access control
- Input validation with express-validator
- Protected routes with middleware

## Development Notes

- The platform is designed to be responsive and mobile-friendly
- All forms include client-side and server-side validation
- Error handling is implemented throughout
- Notifications are stored in the database for in-app display
- Real-time features can be added via Socket.IO

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod --dbpath /data/db`
- Check MongoDB is listening on port 27017

### CORS Errors
- Backend is configured to accept requests from localhost:3000
- Check the frontend is running on port 3000

### Port Already in Use
- Change PORT in .env file
- Kill process using the port: `lsof -i :5000`

### Database Issues
- Delete the database and re-seed:
```bash
# In MongoDB shell
use foodDonationDB
db.dropDatabase()
```

Then restart the server and seed again.

## License

This project is for educational and community purposes.