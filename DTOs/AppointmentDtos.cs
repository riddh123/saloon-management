using System.ComponentModel.DataAnnotations;

namespace LushSalonAPI.DTOs
{
    /// <summary>
    /// DTO for creating appointments
    /// </summary>
    public class CreateAppointmentDto
    {
        [Required]
        public int ServiceId { get; set; }

        public int? StaffId { get; set; }

        [Required]
        public DateTime AppointmentDate { get; set; }

        [Required]
        public string AppointmentTime { get; set; } = string.Empty; // Format: "HH:mm"

        public string? Notes { get; set; }
    }

    /// <summary>
    /// DTO for appointment response
    /// </summary>
    public class AppointmentResponseDto
    {
        public int AppointmentId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string ServiceName { get; set; } = string.Empty;
        public string? StaffName { get; set; }
        public DateTime AppointmentDate { get; set; }
        public string AppointmentTime { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public decimal ServicePrice { get; set; }
        public string? Notes { get; set; }
        public DateTime CreatedDate { get; set; }
    }

    /// <summary>
    /// DTO for updating appointment status
    /// </summary>
    public class UpdateAppointmentStatusDto
    {
        [Required]
        public string Status { get; set; } = string.Empty; // Pending, Confirmed, Completed, Cancelled
    }
}
