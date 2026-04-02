// Model for Customer entity
// Represents a customer in the salon system with contact information

using System.ComponentModel.DataAnnotations;

namespace LushSalonAPI.Models
{
    /// <summary>
    /// Customer model representing clients in the salon system
    /// </summary>
    public class Customer
    {
        /// <summary>
        /// Unique identifier for the customer
        /// Primary key in the database
        /// </summary>
        [Key]
        public int CustomerId { get; set; }

        /// <summary>
        /// Full name of the customer
        /// Required field, maximum 100 characters
        /// </summary>
        [Required(ErrorMessage = "Customer name is required")]
        [StringLength(100, ErrorMessage = "Name cannot exceed 100 characters")]
        [RegularExpression(@"^[A-Za-z\s]+$", ErrorMessage = "Name should contain only alphabets and spaces")]
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Phone number of the customer
        /// Required field, maximum 20 characters
        /// </summary>
        [Required(ErrorMessage = "Phone number is required")]
        [StringLength(20, ErrorMessage = "Phone number cannot exceed 20 characters")]
        [Phone(ErrorMessage = "Invalid phone number format")]
        public string Phone { get; set; } = string.Empty;

        /// <summary>
        /// Email address of the customer
        /// Required field, must be valid email format
        /// </summary>
        [Required(ErrorMessage = "Email is required")]
        [EmailAddress(ErrorMessage = "Invalid email address format")]
        [StringLength(100, ErrorMessage = "Email cannot exceed 100 characters")]
        public string Email { get; set; } = string.Empty;

        /// <summary>
        /// Navigation property to bookings associated with this customer
        /// One customer can have many bookings
        /// </summary>
        public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
    }
}
