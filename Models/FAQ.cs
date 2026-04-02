using System.ComponentModel.DataAnnotations;

namespace LushSalonAPI.Models
{
    /// <summary>
    /// FAQ (Frequently Asked Questions) entity
    /// Stores common questions and answers for customer assistance
    /// Used by Chatbot for automated responses
    /// </summary>
    public class FAQ
    {
        [Key]
        public int FAQId { get; set; }

        [Required]
        [StringLength(500)]
        public string Question { get; set; } = string.Empty;

        [Required]
        [StringLength(2000)]
        public string Answer { get; set; } = string.Empty;

        [StringLength(50)]
        public string Category { get; set; } = "General"; // Services, Pricing, Booking, Policy, Timings

        public DateTime CreatedDate { get; set; } = DateTime.Now;

        public DateTime? UpdatedDate { get; set; }

        [Required]
        [StringLength(20)]
        public string Status { get; set; } = "Active"; // Active, Inactive

        public int DisplayOrder { get; set; } = 0;
    }
}
