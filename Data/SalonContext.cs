// Entity Framework Core DbContext for the Salon Management System
// Manages database connections and entity configuration

using Microsoft.EntityFrameworkCore;
using LushSalonAPI.Models;

namespace LushSalonAPI.Data
{
    /// <summary>
    /// SalonContext is the main database context for the Salon Management System
    /// It inherits from DbContext and manages the connection to SQL Server
    /// Defines DbSet properties for Customer and Booking entities
    /// </summary>
    public class SalonContext : DbContext
    {
        /// <summary>
        /// Constructor that accepts DbContextOptions
        /// These options are configured in Program.cs and passed here
        /// </summary>
        /// <param name="options">Configuration options for the DbContext</param>
        public SalonContext(DbContextOptions<SalonContext> options) : base(options)
        {
        }

        /// <summary>
        /// DbSet for Customer entity
        /// Represents the Customers table in the database
        /// Allows LINQ queries on the Customers collection
        /// </summary>
        public DbSet<Customer> Customers { get; set; }

        /// <summary>
        /// DbSet for Booking entity
        /// Represents the Bookings table in the database
        /// Allows LINQ queries on the Bookings collection
        /// </summary>
        public DbSet<Booking> Bookings { get; set; }

        /// <summary>
        /// DbSet for User entity
        /// Represents the Users table in the database
        /// Allows LINQ queries on the Users collection
        /// </summary>
        public DbSet<User> Users { get; set; }

        /// <summary>
        /// DbSet for Service entity
        /// Represents the Services table in the database
        /// Allows LINQ queries on the Services collection
        /// </summary>
        public DbSet<Service> Services { get; set; }

        /// <summary>
        /// Override OnModelCreating to configure entity relationships and constraints
        /// This method is called when the model is being created
        /// </summary>
        /// <param name="modelBuilder">Builder used to configure the model</param>
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure Customer entity
            modelBuilder.Entity<Customer>(entity =>
            {
                // Set primary key
                entity.HasKey(c => c.CustomerId);

                // Configure properties
                entity.Property(c => c.Name)
                    .IsRequired()
                    .HasMaxLength(100);

                entity.Property(c => c.Phone)
                    .IsRequired()
                    .HasMaxLength(20);

                entity.Property(c => c.Email)
                    .IsRequired()
                    .HasMaxLength(100);

                // Configure relationship: One Customer has many Bookings
                entity.HasMany(c => c.Bookings)
                    .WithOne(b => b.Customer)
                    .HasForeignKey(b => b.CustomerId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Configure Booking entity
            modelBuilder.Entity<Booking>(entity =>
            {
                // Set primary key
                entity.HasKey(b => b.BookingId);

                // Configure properties
                entity.Property(b => b.Service)
                    .IsRequired()
                    .HasMaxLength(100);

                entity.Property(b => b.Status)
                    .IsRequired()
                    .HasMaxLength(50)
                    .HasDefaultValue("Pending");

                entity.Property(b => b.BookingDate)
                    .IsRequired();

                entity.Property(b => b.CreatedAt)
                    .HasDefaultValueSql("GETUTCDATE()");

                entity.Property(b => b.Notes)
                    .HasMaxLength(500);

                // Configure foreign key relationship
                entity.HasOne(b => b.Customer)
                    .WithMany(c => c.Bookings)
                    .HasForeignKey(b => b.CustomerId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Configure User entity
            modelBuilder.Entity<User>(entity =>
            {
                // Set primary key
                entity.HasKey(u => u.UserId);

                // Configure properties
                entity.Property(u => u.FullName)
                    .IsRequired()
                    .HasMaxLength(100);

                entity.Property(u => u.Email)
                    .IsRequired()
                    .HasMaxLength(100);

                entity.Property(u => u.Phone)
                    .IsRequired()
                    .HasMaxLength(20);

                entity.Property(u => u.PasswordHash)
                    .IsRequired();

                entity.Property(u => u.Role)
                    .IsRequired()
                    .HasMaxLength(20)
                    .HasDefaultValue("Customer");

                entity.Property(u => u.IsActive)
                    .HasDefaultValue(true);

                // Add unique constraint on Email
                entity.HasIndex(u => u.Email)
                    .IsUnique();
            });

            // Configure Service entity
            modelBuilder.Entity<Service>(entity =>
            {
                // Set primary key
                entity.HasKey(s => s.ServiceId);

                // Configure properties
                entity.Property(s => s.ServiceName)
                    .IsRequired()
                    .HasMaxLength(100);

                entity.Property(s => s.Description)
                    .HasMaxLength(500);

                entity.Property(s => s.Price)
                    .IsRequired()
                    .HasPrecision(10, 2);

                entity.Property(s => s.Duration)
                    .IsRequired();

                entity.Property(s => s.Category)
                    .HasMaxLength(100);

                entity.Property(s => s.IsActive)
                    .HasDefaultValue(true);
            });
        }
    }
}
