using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LushSalonAPI.Models
{
    /// <summary>
    /// Staff availability entity
    /// Manages working hours and schedules for staff members
    /// </summary>
    public class StaffAvailability
    {
        [Key]
        public int AvailabilityId { get; set; }

        [Required]
        [ForeignKey("Staff")]
        public int StaffId { get; set; }

        [Required]
        [StringLength(10)]
        public string DayOfWeek { get; set; } = string.Empty; // Monday, Tuesday, etc.

        [Required]
        public TimeSpan StartTime { get; set; }

        [Required]
        public TimeSpan EndTime { get; set; }

        public bool IsAvailable { get; set; } = true;

        public DateTime CreatedDate { get; set; } = DateTime.Now;

        // Navigation properties
        public virtual User Staff { get; set; } = null!;
    }
}
