using LushSalonAPI.Data;
using LushSalonAPI.DTOs;
using LushSalonAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace LushSalonAPI.Services
{
    /// <summary>
    /// Service for handling authentication operations
    /// Manages user registration and login with database storage
    /// </summary>
    public interface IAuthService
    {
        Task<LoginResponseDto?> Register(RegisterDto registerDto);
        Task<LoginResponseDto?> Login(LoginDto loginDto);
    }

    public class AuthService : IAuthService
    {
        private readonly SalonContext _context;

        public AuthService(SalonContext context)
        {
            _context = context;
        }

        public async Task<LoginResponseDto?> Register(RegisterDto registerDto)
        {
            // Check if user already exists
            var existingUser = _context.Users.FirstOrDefault(u => u.Email == registerDto.Email);
            if (existingUser != null)
            {
                return null; // User already exists
            }

            // Create new user
            var user = new User
            {
                FullName = registerDto.FullName,
                Email = registerDto.Email,
                Phone = registerDto.Phone,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password),
                Role = registerDto.Role ?? "Customer", // Default to Customer if not specified
                IsActive = true,
                CreatedDate = DateTime.Now
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            // If user is a Customer, also create a Customer record for bookings
            if (user.Role == "Customer")
            {
                var customer = new Customer
                {
                    Name = user.FullName,
                    Email = user.Email,
                    Phone = user.Phone ?? ""
                };

                _context.Customers.Add(customer);
                await _context.SaveChangesAsync();

                // Return the CustomerId as UserId for bookings
                return new LoginResponseDto
                {
                    UserId = customer.CustomerId, // Use CustomerId for customer bookings
                    FullName = user.FullName,
                    Email = user.Email,
                    Role = user.Role,
                    Message = "Registration successful! Please login."
                };
            }

            return new LoginResponseDto
            {
                UserId = user.UserId,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role,
                Message = "Registration successful! Please login."
            };
        }

        public async Task<LoginResponseDto?> Login(LoginDto loginDto)
        {
            // Find user by email
            var user = _context.Users.FirstOrDefault(u => u.Email == loginDto.Email);

            if (user == null || !user.IsActive)
            {
                return null; // User not found or inactive
            }

            // Verify password
            if (!BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash))
            {
                return null; // Invalid password
            }

            // If user is a Customer, return CustomerId instead of UserId for bookings
            if (user.Role == "Customer")
            {
                var customer = _context.Customers.FirstOrDefault(c => c.Email == user.Email);
                
                if (customer != null)
                {
                    return new LoginResponseDto
                    {
                        UserId = customer.CustomerId, // Use CustomerId for customer bookings
                        FullName = user.FullName,
                        Email = user.Email,
                        Role = user.Role,
                        Message = "Login successful!"
                    };
                }
            }

            return new LoginResponseDto
            {
                UserId = user.UserId,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role,
                Message = "Login successful!"
            };
        }
    }
}
