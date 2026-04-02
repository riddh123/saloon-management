-- SQL Script to create the Salon Management System Database
-- Database Name: SalonDB
-- This script creates the Customers and Bookings tables with all necessary columns and constraints

-- Create the database
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'SalonDB')
BEGIN
    CREATE DATABASE SalonDB;
END
GO

-- Use the SalonDB database
USE SalonDB;
GO

-- Create Customers table
-- Stores information about salon customers
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Customers')
BEGIN
    CREATE TABLE Customers (
        -- Primary key: unique identifier for each customer
        CustomerId INT PRIMARY KEY IDENTITY(1,1),
        
        -- Customer's full name - required field
        Name NVARCHAR(100) NOT NULL,
        
        -- Phone number for contact - required field
        Phone NVARCHAR(20) NOT NULL,
        
        -- Email address - required field and must be unique
        Email NVARCHAR(100) NOT NULL UNIQUE,
        
        -- Index on Email for faster lookups
        INDEX IX_Customers_Email (Email)
    );
    
    PRINT 'Customers table created successfully';
END
GO

-- Create Bookings table
-- Stores information about customer bookings/appointments
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Bookings')
BEGIN
    CREATE TABLE Bookings (
        -- Primary key: unique identifier for each booking
        BookingId INT PRIMARY KEY IDENTITY(1,1),
        
        -- Foreign key referencing the customer
        -- ON DELETE CASCADE ensures bookings are deleted when customer is deleted
        CustomerId INT NOT NULL,
        
        -- Name/type of service being booked (e.g., "Hair Cut", "Facial")
        Service NVARCHAR(100) NOT NULL,
        
        -- Date and time of the scheduled appointment
        BookingDate DATETIME NOT NULL,
        
        -- Current status of the booking: "Pending", "Confirmed", "Completed", "Cancelled"
        Status NVARCHAR(50) NOT NULL DEFAULT 'Pending',
        
        -- Timestamp when the booking was created
        CreatedAt DATETIME NOT NULL DEFAULT GETUTCDATE(),
        
        -- Optional notes or special requests
        Notes NVARCHAR(500),
        
        -- Foreign key constraint to Customers table
        CONSTRAINT FK_Bookings_Customers 
            FOREIGN KEY (CustomerId) 
            REFERENCES Customers(CustomerId) 
            ON DELETE CASCADE,
        
        -- Indexes for better query performance
        INDEX IX_Bookings_CustomerId (CustomerId),
        INDEX IX_Bookings_BookingDate (BookingDate),
        INDEX IX_Bookings_Status (Status)
    );
    
    PRINT 'Bookings table created successfully';
END
GO

-- Display table structure for verification
PRINT '================================';
PRINT 'Salon Management System Database Created';
PRINT '================================';
PRINT '';
PRINT 'Customers Table Structure:';
EXEC sp_columns 'Customers';

PRINT '';
PRINT 'Bookings Table Structure:';
EXEC sp_columns 'Bookings';

PRINT '';
PRINT 'Database setup completed successfully!';
PRINT 'You can now run the ASP.NET Core API application.';
