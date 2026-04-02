using System.ComponentModel.DataAnnotations;

namespace LushSalonAPI.Models
{
    /// <summary>
    /// Salon service entity
    /// Contains details about services offered by the salon
    /// </summary>
    public class Service
    {
        [Key]
        public int ServiceId { get; set; }

        [Required]
        [StringLength(100)]
        public string ServiceName { get; set; } = string.Empty;

        [StringLength(500)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [Range(0, double.MaxValue)]
        public decimal Price { get; set; }

        [Required]
        [Range(1, 480)] // Duration in minutes (up to 8 hours)
        public int Duration { get; set; }

        [StringLength(100)]
        public string Category { get; set; } = string.Empty; // Hair, Nails, Spa, Facial, etc.

        public bool IsActive { get; set; } = true;

        public DateTime CreatedDate { get; set; } = DateTime.Now;
    }
}
