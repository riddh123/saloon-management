using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LushSalonAPI.Models
{
    /// <summary>
    /// Feedback entity for customer reviews and ratings
    /// </summary>
    public class Feedback
    {
        [Key]
        public int FeedbackId { get; set; }

        [Required]
        public int CustomerId { get; set; }

        public int? ServiceId { get; set; }

        [Range(1, 5)]
        public int Rating { get; set; } = 5;

        [StringLength(1000)]
        public string? Comments { get; set; }

        public DateTime CreatedDate { get; set; } = DateTime.Now;
    }
}
