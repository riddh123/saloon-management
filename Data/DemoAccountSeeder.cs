using LushSalonAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace LushSalonAPI.Data
{
    public static class DemoAccountSeeder
    {
        public static async Task SeedAsync(SalonContext context)
        {
            var demoUsers = new List<User>
            {
                new()
                {
                    FullName = "Demo Admin",
                    Email = "admin.demo@lushsalon.local",
                    Phone = "9000000001",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Demo@123"),
                    Role = "Admin",
                    IsActive = true,
                    CreatedDate = DateTime.Now
                },
                new()
                {
                    FullName = "Arjun Mehta",
                    Email = "staff.demo@lushsalon.local",
                    Phone = "9000000002",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Demo@123"),
                    Role = "Staff",
                    IsActive = true,
                    CreatedDate = DateTime.Now
                },
                new()
                {
                    FullName = "Demo Customer",
                    Email = "customer.demo@lushsalon.local",
                    Phone = "9000000003",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Demo@123"),
                    Role = "Customer",
                    IsActive = true,
                    CreatedDate = DateTime.Now
                }
            };

            foreach (var demoUser in demoUsers)
            {
                var existingUser = await context.Users
                    .FirstOrDefaultAsync(u => u.Email.ToLower() == demoUser.Email.ToLower());

                if (existingUser == null)
                {
                    context.Users.Add(demoUser);
                }
                else if (demoUser.Email == "staff.demo@lushsalon.local" && existingUser.FullName != demoUser.FullName)
                {
                    existingUser.FullName = demoUser.FullName;
                    context.Users.Update(existingUser);
                }
            }

            var demoCustomerEmail = "customer.demo@lushsalon.local";
            var customerExistsForDemoUser = await context.Customers
                .AnyAsync(c => c.Email.ToLower() == demoCustomerEmail.ToLower());

            if (!customerExistsForDemoUser)
            {
                context.Customers.Add(new Customer
                {
                    Name = "Demo Customer",
                    Email = demoCustomerEmail,
                    Phone = "9000000003"
                });
            }

            if (!await context.Services.AnyAsync())
            {
                context.Services.AddRange(
                    new Service
                    {
                        ServiceName = "Classic Haircut",
                        Description = "Precision haircut with wash and styling.",
                        Price = 499,
                        Duration = 45,
                        Category = "Hair",
                        IsActive = true,
                        CreatedDate = DateTime.Now
                    },
                    new Service
                    {
                        ServiceName = "Glow Facial",
                        Description = "Deep cleansing and hydration facial treatment.",
                        Price = 1199,
                        Duration = 60,
                        Category = "Facial",
                        IsActive = true,
                        CreatedDate = DateTime.Now
                    },
                    new Service
                    {
                        ServiceName = "Spa Manicure",
                        Description = "Nail care, shaping, and polish with hand spa.",
                        Price = 699,
                        Duration = 40,
                        Category = "Nails",
                        IsActive = true,
                        CreatedDate = DateTime.Now
                    }
                );
            }

            await context.SaveChangesAsync();

            if (!await context.Bookings.AnyAsync())
            {
                var demoCustomer = await context.Customers
                    .FirstOrDefaultAsync(c => c.Email.ToLower() == demoCustomerEmail.ToLower());

                if (demoCustomer != null)
                {
                    context.Bookings.AddRange(
                        new Booking
                        {
                            CustomerId = demoCustomer.CustomerId,
                            Service = "Classic Haircut",
                            BookingDate = DateTime.Now.Date.AddDays(1).AddHours(11),
                            Status = "Pending",
                            Notes = "Prefers side fade.",
                            CreatedAt = DateTime.Now
                        },
                        new Booking
                        {
                            CustomerId = demoCustomer.CustomerId,
                            Service = "Glow Facial",
                            BookingDate = DateTime.Now.Date.AddDays(2).AddHours(15),
                            Status = "Confirmed",
                            Notes = "First-time facial appointment.",
                            CreatedAt = DateTime.Now
                        }
                    );

                    await context.SaveChangesAsync();
                }
            }
        }
    }
}