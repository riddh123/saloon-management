using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LushSalonAPI.Models
{
    /// <summary>
    /// Payment entity for tracking appointment payments
    /// </summary>
    public class Payment
    {
        [Key]
        public int PaymentId { get; set; }

        [Required]
        [ForeignKey("Appointment")]
        public int AppointmentId { get; set; }

        [Required]
        [Range(0, double.MaxValue)]
        public decimal Amount { get; set; }

        [Required]
        [StringLength(20)]
        public string PaymentMethod { get; set; } = string.Empty; // Cash, Card, UPI, Online

        [Required]
        [StringLength(20)]
        public string PaymentStatus { get; set; } = "Pending"; // Pending, Paid, Refunded

        public DateTime PaymentDate { get; set; } = DateTime.Now;

        [StringLength(100)]
        public string? TransactionId { get; set; }

        // Navigation properties
        public virtual Appointment Appointment { get; set; } = null!;
    }
}
