// Model for Booking entity
// Represents an appointment or booking made by a customer for a salon service

using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LushSalonAPI.Models
{
    /// <summary>
    /// Booking model representing appointments and reservations in the salon system
    /// </summary>
    public class Booking
    {
        /// <summary>
        /// Unique identifier for the booking
        /// Primary key in the database
        /// </summary>
        [Key]
        public int BookingId { get; set; }

        /// <summary>
        /// Foreign key referencing the customer who made the booking
        /// Links this booking to a specific customer
        /// </summary>
        [Required(ErrorMessage = "Customer ID is required")]
        [ForeignKey("Customer")]
        public int CustomerId { get; set; }

        /// <summary>
        /// Navigation property to the associated customer
        /// Allows access to customer details from the booking
        /// </summary>
        public Customer? Customer { get; set; }

        /// <summary>
        /// Name or type of service being booked
        /// Examples: "Hair Cut", "Facial", "Massage", etc.
        /// Required field, maximum 100 characters
        /// </summary>
        [Required(ErrorMessage = "Service name is required")]
        [StringLength(100, ErrorMessage = "Service name cannot exceed 100 characters")]
        public string Service { get; set; } = string.Empty;

        /// <summary>
        /// Date and time when the booking/appointment is scheduled
        /// Required field
        /// </summary>
        [Required(ErrorMessage = "Booking date and time is required")]
        public DateTime BookingDate { get; set; }

        /// <summary>
        /// Current status of the booking
        /// Possible values: "Pending", "Confirmed", "Completed", "Cancelled"
        /// Default value is "Pending"
        /// </summary>
        [Required(ErrorMessage = "Status is required")]
        [StringLength(50, ErrorMessage = "Status cannot exceed 50 characters")]
        public string Status { get; set; } = "Pending";

        /// <summary>
        /// Timestamp indicating when the booking was created
        /// Automatically set to current date and time
        /// </summary>
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        /// <summary>
        /// Optional notes or special requests for the booking
        /// Maximum 500 characters
        /// </summary>
        [StringLength(500, ErrorMessage = "Notes cannot exceed 500 characters")]
        public string? Notes { get; set; }
    }
}
