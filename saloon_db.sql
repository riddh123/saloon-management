-- SQL Server Script for Saloon Management System Database
-- Database Name: SaloonDB
-- This script creates all necessary tables with relationships and sample data

-- ===================================================
-- 1. CREATE DATABASE
-- ===================================================
-- Switch to master database first
USE master;
GO

-- Drop existing database if it exists
IF DB_ID('SaloonDB') IS NOT NULL
BEGIN
    ALTER DATABASE SaloonDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE SaloonDB;
END
GO

CREATE DATABASE SaloonDB;
GO

USE SaloonDB;
GO

-- ===================================================
-- 2. CREATE USERS TABLE
-- ===================================================
-- Stores user information for all types: Admin, Staff, Customer
CREATE TABLE Users (
    UserId INT PRIMARY KEY IDENTITY(1,1),
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) NOT NULL UNIQUE,
    Phone NVARCHAR(20) NOT NULL,
    PasswordHash NVARCHAR(MAX) NOT NULL,
    Role NVARCHAR(20) NOT NULL DEFAULT 'Customer',  -- Admin, Staff, Customer
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedDate DATETIME NOT NULL DEFAULT GETUTCDATE()
);

-- Create index on Email for faster lookups
CREATE NONCLUSTERED INDEX IX_Users_Email ON Users(Email);

-- Create index on Role for filtering users by role
CREATE NONCLUSTERED INDEX IX_Users_Role ON Users(Role);

-- ===================================================
-- 3. CREATE SERVICES TABLE
-- ===================================================
-- Stores salon service information
CREATE TABLE Services (
    ServiceId INT PRIMARY KEY IDENTITY(1,1),
    ServiceName NVARCHAR(100) NOT NULL,
    Description NVARCHAR(500),
    Price DECIMAL(10, 2) NOT NULL,
    Duration INT NOT NULL,  -- Duration in minutes
    Category NVARCHAR(100),  -- Hair, Nails, Spa, Facial, etc.
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedDate DATETIME NOT NULL DEFAULT GETUTCDATE()
);

-- Create index on Category for filtering services
CREATE NONCLUSTERED INDEX IX_Services_Category ON Services(Category);

-- ===================================================
-- 4. CREATE CUSTOMERS TABLE
-- ===================================================
-- Stores customer information
CREATE TABLE Customers (
    CustomerId INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) NOT NULL,
    Phone NVARCHAR(20) NOT NULL,
    CreatedDate DATETIME NOT NULL DEFAULT GETUTCDATE()
);

-- Create index on Email for customer lookups
CREATE NONCLUSTERED INDEX IX_Customers_Email ON Customers(Email);

-- ===================================================
-- 5. CREATE BOOKINGS TABLE
-- ===================================================
-- Stores booking/appointment information
CREATE TABLE Bookings (
    BookingId INT PRIMARY KEY IDENTITY(1,1),
    CustomerId INT NOT NULL,
    Service NVARCHAR(100) NOT NULL,
    BookingDate DATETIME NOT NULL,
    Status NVARCHAR(50) NOT NULL DEFAULT 'Pending',  -- Pending, Confirmed, Completed, Cancelled
    Notes NVARCHAR(500),
    CreatedAt DATETIME NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_Bookings_Customers FOREIGN KEY (CustomerId) 
        REFERENCES Customers(CustomerId) ON DELETE CASCADE
);

-- Create index on CustomerId for faster customer booking lookups
CREATE NONCLUSTERED INDEX IX_Bookings_CustomerId ON Bookings(CustomerId);

-- Create index on Status for filtering bookings by status
CREATE NONCLUSTERED INDEX IX_Bookings_Status ON Bookings(Status);

-- Create index on BookingDate for date range queries
CREATE NONCLUSTERED INDEX IX_Bookings_BookingDate ON Bookings(BookingDate);

-- ===================================================
-- 6. INSERT SAMPLE DATA - USERS
-- ===================================================
INSERT INTO Users (FullName, Email, Phone, PasswordHash, Role, IsActive) VALUES
('Admin User', 'admin@lushsalon.com', '1234567890', '$2a$11$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeoeDJJpkEIUKX.VrNKy2', 'Admin', 1),
('Sarah Smith', 'sarah@lushsalon.com', '9876543210', '$2a$11$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeoeDJJpkEIUKX.VrNKy2', 'Staff', 1),
('John Doe', 'john@example.com', '5551234567', '$2a$11$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeoeDJJpkEIUKX.VrNKy2', 'Customer', 1),
('Emily Johnson', 'emily@example.com', '5557654321', '$2a$11$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeoeDJJpkEIUKX.VrNKy2', 'Staff', 1),
('Michael Wilson', 'michael@example.com', '5559876543', '$2a$11$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeoeDJJpkEIUKX.VrNKy2', 'Customer', 1);

-- ===================================================
-- 7. INSERT SAMPLE DATA - SERVICES
-- ===================================================
INSERT INTO Services (ServiceName, Description, Price, Duration, Category, IsActive) VALUES
('Haircut & Styling', 'Professional haircut and styling by expert stylists', 30.00, 30, 'Hair', 1),
('Hair Coloring', 'Full hair coloring service with premium products', 80.00, 120, 'Hair', 1),
('Facial Treatment', 'Rejuvenating facial treatment for glowing skin', 50.00, 60, 'Skin', 1),
('Manicure', 'Complete manicure service with nail art options', 25.00, 45, 'Nails', 1),
('Pedicure', 'Relaxing pedicure service with foot massage', 35.00, 60, 'Nails', 1),
('Spa Package', 'Complete spa experience including massage and treatments', 150.00, 180, 'Spa', 1),
('Bridal Makeup', 'Complete bridal makeup package', 120.00, 90, 'Makeup', 1),
('Hair Spa', 'Deep conditioning hair spa treatment', 45.00, 60, 'Hair', 1);

-- ===================================================
-- 8. INSERT SAMPLE DATA - CUSTOMERS
-- ===================================================
INSERT INTO Customers (Name, Email, Phone) VALUES
('Alice Brown', 'alice@example.com', '5551111111'),
('Bob Smith', 'bob@example.com', '5552222222'),
('Carol Davis', 'carol@example.com', '5553333333'),
('David Miller', 'david@example.com', '5554444444'),
('Emma Wilson', 'emma@example.com', '5555555555');

-- ===================================================
-- 9. INSERT SAMPLE DATA - BOOKINGS
-- ===================================================
INSERT INTO Bookings (CustomerId, Service, BookingDate, Status, Notes) VALUES
(1, 'Haircut & Styling', DATEADD(day, 5, CAST(GETUTCDATE() AS DATE)), 'Pending', 'Regular trim'),
(2, 'Hair Coloring', DATEADD(day, 7, CAST(GETUTCDATE() AS DATE)), 'Confirmed', 'Blonde highlights'),
(3, 'Facial Treatment', DATEADD(day, 3, CAST(GETUTCDATE() AS DATE)), 'Pending', 'Deep cleaning facial'),
(4, 'Manicure', DATEADD(day, 2, CAST(GETUTCDATE() AS DATE)), 'Confirmed', 'French manicure'),
(5, 'Pedicure', DATEADD(day, 8, CAST(GETUTCDATE() AS DATE)), 'Pending', 'Gel pedicure'),
(1, 'Bridal Makeup', DATEADD(day, 30, CAST(GETUTCDATE() AS DATE)), 'Pending', 'Wedding day makeup');

-- ===================================================
-- 10. VERIFY DATA INSERT
-- ===================================================
-- Query to verify all data has been inserted correctly
DECLARE @UsersCount INT;
DECLARE @ServicesCount INT;
DECLARE @CustomersCount INT;
DECLARE @BookingsCount INT;

SELECT @UsersCount = COUNT(*) FROM Users;
SELECT @ServicesCount = COUNT(*) FROM Services;
SELECT @CustomersCount = COUNT(*) FROM Customers;
SELECT @BookingsCount = COUNT(*) FROM Bookings;

PRINT 'Users Count: ' + CAST(@UsersCount AS VARCHAR);
PRINT 'Services Count: ' + CAST(@ServicesCount AS VARCHAR);
PRINT 'Customers Count: ' + CAST(@CustomersCount AS VARCHAR);
PRINT 'Bookings Count: ' + CAST(@BookingsCount AS VARCHAR);

-- Display sample data
PRINT '';
PRINT '===== USERS =====';
SELECT * FROM Users;

PRINT '';
PRINT '===== SERVICES =====';
SELECT * FROM Services;

PRINT '';
PRINT '===== CUSTOMERS =====';
SELECT * FROM Customers;

PRINT '';
PRINT '===== BOOKINGS =====';
SELECT * FROM Bookings;
