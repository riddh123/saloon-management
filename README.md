# Lush Salon Management System - Backend API

## Project Overview

This is a complete ASP.NET Core Web API backend for a Salon Management System. It provides RESTful endpoints for managing:
- **Users** (Admin, Staff, Customer roles)
- **Services** (Salon services with pricing and duration)
- **Bookings** (Customer appointments and reservations)
- **Customers** (Customer information)

**Technology Stack:**
- ASP.NET Core 8.0 Web API
- Entity Framework Core (ORM)
- SQL Server 2019+
- C# with async/await patterns
- Swagger/OpenAPI documentation
- BCrypt password hashing

---

## 1. What You Need to Install

### .NET 8.0 SDK (Required)
- Go to: https://dotnet.microsoft.com/download/dotnet/8.0
- Download and install
- Open Command Prompt and type: `dotnet --version` (should show 8.0.xxx)

### SQL Server (Required - Choose ONE)
**Free Option 1: SQL Server Express** (Best for beginners)
- Download: https://www.microsoft.com/sql-server/sql-server-express-download
- Run installer
- Select "Express" edition
- Click Next → Next → Install
- Keep default settings (Instance name: SQLEXPRESS)

**Free Option 2: SQL Server Developer Edition** (More features)
- Download from Microsoft website - same process as Express

### SQL Server Management Studio (SSMS) (Highly Recommended)
- Download: https://learn.microsoft.com/sql-server/ssms/download-sql-server-management-studio-ssms
- This is the easy tool to manage your databases
- Install and launch it

### Visual Studio Code (Optional)
- Download: https://code.visualstudio.com/
- Install the C# extension (from Extensions tab)

---

## 2. Setup Instructions

### Step 1: Clone or Extract Project
```bash
cd "c:\Users\Riddhi\Downloads\saloon project\LushSalonAPI"
```

### Step 2: Connect to Your Database (Easy Way)

**EASIEST METHOD - Use SQL Server Management Studio (SSMS):**

1. **Open SSMS** (search for "SQL Server Management Studio" in Windows)

2. **Connect to your server:**
   - Server name: Type `LAPTOP-IG0CSOJR\SQLEXPRESS` 
   - Authentication: Select "Windows Authentication"
   - Click "Connect"

3. **Create the database:**
   - Right-click on "Databases" in the left panel
   - Select "New Database"
   - Name it: `SaloonDB`
   - Click OK

4. **Import the tables:**
   - In menu bar, go to File → Open → File
   - Find and open: `saloon_db.sql` (from your project folder)
   - Click the green "Execute" button (or press F5)
   - Wait for it to finish
   - Check the Messages tab for "Commands completed successfully"

✓ Your database is now ready!

---

### Step 3: Tell the App Where Your Database Is

**Edit `appsettings.json` file:**

Open the file: `appsettings.json` in your project folder

Change this line with your SQL Server name:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=LAPTOP-IG0CSOJR\\SQLEXPRESS;Database=SaloonDB;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True"
  }
}
```

**How to find your Server Name:**
1. Open SQL Server Management Studio
2. Look at the top left where it says "Server name" - that's your server name
3. Common names:
   - `LAPTOP-IG0CSOJR\SQLEXPRESS` (most common)
   - `.\SQLEXPRESS` (means your computer)
   - `localhost\SQLEXPRESS` (also works)

### Step 4: Restore NuGet Packages

```bash
dotnet restore
```

---

## Database Connection Troubleshooting

**Problem: "Connection string" error when running app**
- Solution: Check your `appsettings.json` file - make sure the server name matches exactly

**Problem: "Cannot open database 'SaloonDB'"**
- Solution: The database wasn't created. Go back to Step 2 and run `saloon_db.sql` in SSMS again

**Problem: "Login failed for user"**
- Solution: In SSMS, make sure you selected "Windows Authentication" when connecting

**Problem: Can't find SQL Server name**
- Easy way: Open SSMS → look at the dropdown at the top left → that's your server name
- Copy that exact name to `appsettings.json`

**Problem: SSMS won't open**
- Make sure SQL Server Express is installed first
- Then install SSMS
- Restart your computer if needed

### Step 5: Run the Application

```bash
dotnet run
```

**Expected output:**
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5200
info: Microsoft.Hosting.Lifetime[0]
      Application started. Press Ctrl+C to shut down.
```

The API is now running!

---

## 3. Testing the API

### Demo Accounts

These accounts are seeded automatically when the API starts (if they do not already exist):

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin.demo@lushsalon.local` | `Demo@123` |
| Staff | `staff.demo@lushsalon.local` | `Demo@123` |
| Customer | `customer.demo@lushsalon.local` | `Demo@123` |

### Auto Demo Data (When Empty)

At startup, the API also seeds demo data into empty tables so dashboards are not blank:

- `Services`: 3 sample services (Haircut, Facial, Manicure)
- `Customers`: demo customer profile
- `Bookings`: 2 sample bookings for the demo customer
- `Feedback`: preloaded in-memory sample feedback entries

### Option 1: Swagger UI (Recommended for Beginners)
1. Open browser and go to: `http://localhost:5200/swagger/index.html`
2. All endpoints are listed with documentation
3. Click "Try it out" on any endpoint to test

### Option 2: Using VS Code REST Client Extension
1. Install "REST Client" extension in VS Code
2. Open `LushSalonAPI.http` file
3. Click "Send Request" above each endpoint

### Option 3: Using curl or Postman

**Example - Get all services:**
```bash
curl http://localhost:5200/api/services
```

**Example - Create a user:**
```bash
curl -X POST http://localhost:5200/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "phone": "1234567890",
    "password": "TestPassword123",
    "role": "Customer"
  }'
```

---

## 4. API Endpoints

### Users API
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users |
| GET | `/api/users/{id}` | Get user by ID |
| GET | `/api/users/role/{role}` | Get users by role |
| POST | `/api/users` | Create new user |
| PUT | `/api/users/{id}` | Update user |
| DELETE | `/api/users/{id}` | Delete user |

### Services API
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/services` | Get all services |
| GET | `/api/services/{id}` | Get service by ID |
| GET | `/api/services/category/{category}` | Get services by category |
| POST | `/api/services` | Create new service |
| PUT | `/api/services/{id}` | Update service |
| DELETE | `/api/services/{id}` | Delete service |

### Bookings API
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bookings` | Get all bookings |
| GET | `/api/bookings/{id}` | Get booking by ID |
| GET | `/api/bookings/customer/{customerId}` | Get bookings for customer |
| GET | `/api/bookings/status/{status}` | Get bookings by status |
| POST | `/api/bookings` | Create new booking |
| PUT | `/api/bookings/{id}` | Update booking |
| PUT | `/api/bookings/{id}/status` | Update booking status |
| DELETE | `/api/bookings/{id}` | Delete booking |

### Sample Request Bodies

**Create User:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "password": "SecurePassword123",
  "role": "Customer"
}
```

**Create Service:**
```json
{
  "serviceName": "Haircut",
  "description": "Professional haircut",
  "price": 30.00,
  "duration": 30,
  "category": "Hair"
}
```

**Create Booking:**
```json
{
  "customerId": 1,
  "service": "Haircut",
  "bookingDate": "2026-02-15T10:00:00",
  "status": "Pending",
  "notes": "Please mention any special requirements"
}
```

---

## 5. Connection String Setup for Different Environments

### For Another System (Friend's Computer)

**Step 1: Share the project**
- Copy the entire `LushSalonAPI` folder to the friend's computer
- Make sure they have .NET 8.0 SDK installed

**Step 2: Create database on their SQL Server**
- They need to create a SQL Server instance (SQL Server Express is free)
- Then run the `saloon_db.sql` script on their SQL Server

**Step 3: Update connection string for their server**
Example for different server names:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=FRIEND_COMPUTER\\SQLEXPRESS;Database=SaloonDB;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True"
  }
}
```

**Step 4: Run the application**
```bash
cd LushSalonAPI
dotnet run
```

### SQL Server Authentication (Instead of Windows Auth)
If using SQL Server credentials instead of Windows authentication:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=COMPUTER_NAME\\SQLEXPRESS;Database=SaloonDB;User Id=sa;Password=YourPassword;MultipleActiveResultSets=true;TrustServerCertificate=True"
  }
}
```

---

## 6. Project Structure

```
LushSalonAPI/
├── Controllers/
│   ├── UsersController.cs          # User management endpoints
│   ├── ServicesController.cs        # Service management endpoints
│   └── BookingsController.cs        # Booking management endpoints
├── Models/
│   ├── User.cs                      # User entity with validation
│   ├── Service.cs                   # Service entity
│   ├── Booking.cs                   # Booking entity
│   └── Customer.cs                  # Customer entity
├── Data/
│   └── SalonContext.cs              # Entity Framework DbContext
├── Program.cs                        # Application configuration
├── appsettings.json                 # Configuration (connection string, JWT)
├── LushSalonAPI.csproj              # Project file
├── saloon_db.sql                    # Database creation script
└── wwwroot/                         # Frontend static files
```

---

## 7. Common Issues & Solutions

### Issue: "Cannot connect to database"
**Solution:**
- Verify SQL Server is running: Services → "SQL Server (SQLEXPRESS)"
- Check connection string server name matches your SQL Server instance
- Use SSMS to test connection manually

### Issue: "Database already exists error"
**Solution:**
- Drop existing database in SSMS and run script again:
```sql
DROP DATABASE SaloonDB;
-- Then run saloon_db.sql
```

### Issue: "Trusted_Connection=True error"
**Solution:** Change to SQL Server Authentication in `appsettings.json`:
```json
"DefaultConnection": "Server=.\\SQLEXPRESS;Database=SaloonDB;User Id=sa;Password=YourPassword;TrustServerCertificate=True"
```

### Issue: Port 5200 already in use
**Solution:** Change port in Properties/launchSettings.json:
```json
"applicationUrl": "https://localhost:5201;http://localhost:5201"
```

---

## 8. Database Schema

### Users Table
```
UserId (PK, Identity)
FullName (Required, 100 chars)
Email (Required, Unique, 100 chars)
Phone (Required, 20 chars)
PasswordHash (Required, Hashed with BCrypt)
Role (Required, Default: 'Customer')
IsActive (Required, Default: 1)
CreatedDate (Required)
```

### Services Table
```
ServiceId (PK, Identity)
ServiceName (Required, 100 chars)
Description (500 chars)
Price (Required, Decimal)
Duration (Required, Minutes)
Category (100 chars)
IsActive (Required, Default: 1)
CreatedDate (Required)
```

### Bookings Table
```
BookingId (PK, Identity)
CustomerId (FK to Customers)
Service (Required, 100 chars)
BookingDate (Required)
Status (Required, Default: 'Pending')
Notes (500 chars)
CreatedAt (Required)
```

### Customers Table
```
CustomerId (PK, Identity)
Name (Required, 100 chars)
Email (Required, 100 chars)
Phone (Required, 20 chars)
CreatedDate (Required)
```

---

## 9. Notes for Viva/Exam Explanation

**Backend Architecture:**
- **MVC Pattern**: Controllers handle requests, Models define data structure, Data layer manages database
- **Entity Framework Core**: ORM that maps C# objects to database tables automatically
- **Async/Await**: Controllers use async methods for better performance with I/O operations
- **Dependency Injection**: DbContext injected into controllers for loose coupling

**Key Concepts:**
1. RESTful API design using HTTP methods (GET, POST, PUT, DELETE)
2. HTTP Status Codes (200 OK, 201 Created, 404 Not Found, 500 Server Error)
3. Foreign Keys: Bookings table links to Customers table
4. Validations: Input validation in request models
5. Error Handling: Try-catch blocks for graceful error responses

**Sample Code Explanation:**
- Controllers receive requests and delegate to EF Core
- EF Core uses DbContext to communicate with SQL Server
- Relationships defined in OnModelCreating (one-to-many: Customer → Bookings)
- Cascade delete: Deleting a customer automatically deletes related bookings

---

## 10. Running Tests

Once the backend is running, you can test APIs using:

**Test User Creation:**
```bash
curl -X POST http://localhost:5200/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test Customer",
    "email": "testcustomer@example.com",
    "phone": "9999999999",
    "password": "Password123",
    "role": "Customer"
  }'
```

**Test Get All Services:**
```bash
curl http://localhost:5200/api/services
```

**Test Create Booking:**
```bash
curl -X POST http://localhost:5200/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": 1,
    "service": "Haircut & Styling",
    "bookingDate": "2026-02-20T14:00:00",
    "status": "Pending",
    "notes": "First visit"
  }'
```

---

## 11. Additional Resources

- **Entity Framework Core Docs**: https://learn.microsoft.com/ef/core/
- **ASP.NET Core API Docs**: https://learn.microsoft.com/aspnet/core/
- **SQL Server Documentation**: https://learn.microsoft.com/sql/
- **RESTful API Design**: https://restfulapi.net/

---

## 12. Support

For issues or questions:
1. Check the error message in the console
2. Verify database connection with SSMS
3. Ensure all prerequisites are installed
4. Check connection string matches your SQL Server instance

---

**Version**: 1.0  
**Last Updated**: February 2026  
**University**: Mumbai University - TYBSc IT Practical  
**Project**: Saloon Management System Backend
