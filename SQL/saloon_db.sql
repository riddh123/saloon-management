-- ============================================
-- Lush Salon Management System Database Script
-- SQL Server 2019+
-- ============================================

-- Switch to master database first
USE master;
GO

-- Drop database if it exists
IF EXISTS (SELECT 1 FROM sys.databases WHERE name = 'SaloonDB')
BEGIN
    ALTER DATABASE SaloonDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE SaloonDB;
END
GO

-- Create the database
CREATE DATABASE SaloonDB;
GO

USE SaloonDB;
GO

-- ============================================
-- Create Tables
-- ============================================

-- Users Table
CREATE TABLE Users (
    UserId INT PRIMARY KEY IDENTITY(1,1),
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) NOT NULL UNIQUE,
    Phone NVARCHAR(20),
    PasswordHash NVARCHAR(MAX) NOT NULL,
    Role NVARCHAR(50) NOT NULL, -- Admin, Staff, Customer
    IsActive BIT DEFAULT 1,
    CreatedDate DATETIME DEFAULT GETUTCDATE()
);

-- Services Table
CREATE TABLE Services (
    ServiceId INT PRIMARY KEY IDENTITY(1,1),
    ServiceName NVARCHAR(100) NOT NULL,
    Description NVARCHAR(500),
    Price DECIMAL(10,2) NOT NULL,
    Duration INT NOT NULL, -- in minutes
    Category NVARCHAR(50),
    IsActive BIT DEFAULT 1,
    CreatedDate DATETIME DEFAULT GETUTCDATE()
);

-- Customers Table
CREATE TABLE Customers (
    CustomerId INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) UNIQUE,
    Phone NVARCHAR(20),
    CreatedDate DATETIME DEFAULT GETUTCDATE()
);

-- Bookings Table
CREATE TABLE Bookings (
    BookingId INT PRIMARY KEY IDENTITY(1,1),
    CustomerId INT NOT NULL,
    Service NVARCHAR(100) NOT NULL,
    BookingDate DATETIME NOT NULL,
    Status NVARCHAR(50) DEFAULT 'Pending', -- Pending, Confirmed, Completed, Cancelled
    Notes NVARCHAR(500),
    CreatedAt DATETIME DEFAULT GETUTCDATE(),
    FOREIGN KEY (CustomerId) REFERENCES Customers(CustomerId) ON DELETE CASCADE
);

-- FAQs Table
CREATE TABLE FAQs (
    FAQId INT PRIMARY KEY IDENTITY(1,1),
    Question NVARCHAR(500) NOT NULL,
    Answer NVARCHAR(2000) NOT NULL,
    Category NVARCHAR(100),
    DisplayOrder INT,
    Status NVARCHAR(50) DEFAULT 'Active',
    CreatedDate DATETIME DEFAULT GETUTCDATE()
);

-- Feedback Table
CREATE TABLE Feedbacks (
    FeedbackId INT PRIMARY KEY IDENTITY(1,1),
    CustomerId INT NOT NULL,
    ServiceId INT,
    Rating INT CHECK (Rating >= 1 AND Rating <= 5),
    Comments NVARCHAR(1000),
    CreatedDate DATETIME DEFAULT GETUTCDATE(),
    FOREIGN KEY (CustomerId) REFERENCES Customers(CustomerId) ON DELETE CASCADE
);

-- ============================================
-- Create Indexes for Performance
-- ============================================

CREATE INDEX IX_Users_Email ON Users(Email);
CREATE INDEX IX_Users_Role ON Users(Role);
CREATE INDEX IX_Services_Category ON Services(Category);
CREATE INDEX IX_Bookings_CustomerId ON Bookings(CustomerId);
CREATE INDEX IX_Bookings_Status ON Bookings(Status);
CREATE INDEX IX_Bookings_BookingDate ON Bookings(BookingDate);
CREATE INDEX IX_Feedbacks_CustomerId ON Feedbacks(CustomerId);

-- ============================================
-- Insert Sample Data
-- ============================================

-- No sample users - users must register through the app
-- Sample Users (empty - users register via app)
-- INSERT INTO Users (FullName, Email, Phone, PasswordHash, Role, IsActive)
-- VALUES (...)

-- Sample Services
INSERT INTO Services (ServiceName, Description, Price, Duration, Category, IsActive)
VALUES 
    ('Haircut & Styling', 'Professional haircut with styling', 500.00, 45, 'Hair', 1),
    ('Hair Coloring', 'Full head coloring with premium dye', 1500.00, 90, 'Hair', 1),
    ('Facial Treatment', 'Deep cleansing facial for all skin types', 800.00, 60, 'Skincare', 1),
    ('Pedicure', 'Full foot spa with nail care', 600.00, 45, 'Nails', 1),
    ('Manicure', 'Hand care with nail art options', 400.00, 30, 'Nails', 1),
    ('Bridal Makeup', 'Complete bridal makeup package', 3000.00, 120, 'Makeup', 1),
    ('Massage Therapy', 'Relaxing full body massage', 1200.00, 60, 'Spa', 1),
    ('Hair Spa', 'Nourishing hair spa treatment', 700.00, 45, 'Hair', 1);

-- Sample Customers (empty - created via bookings)
-- INSERT INTO Customers (Name, Email, Phone)
-- VALUES (...)

-- Sample Bookings (empty - created via appointments)
-- INSERT INTO Bookings (CustomerId, Service, BookingDate, Status, Notes)
-- VALUES (...)

-- Sample FAQs (empty - can be managed via admin dashboard)
-- INSERT INTO FAQs (Question, Answer, Category, DisplayOrder, Status)
-- VALUES (...)

-- ============================================
-- Verification Queries
-- ============================================

PRINT '===== Database Created Successfully =====';
PRINT '';

DECLARE @UserCount INT;
DECLARE @ServiceCount INT;
DECLARE @CustomerCount INT;
DECLARE @BookingCount INT;

SELECT @UserCount = COUNT(*) FROM Users;
SELECT @ServiceCount = COUNT(*) FROM Services;
SELECT @CustomerCount = COUNT(*) FROM Customers;
SELECT @BookingCount = COUNT(*) FROM Bookings;

PRINT 'Total Users: ' + CAST(@UserCount AS NVARCHAR(10));
PRINT 'Total Services: ' + CAST(@ServiceCount AS NVARCHAR(10));
PRINT 'Total Customers: ' + CAST(@CustomerCount AS NVARCHAR(10));
PRINT 'Total Bookings: ' + CAST(@BookingCount AS NVARCHAR(10));
PRINT '';
PRINT 'Database setup complete! Ready for API integration.';
