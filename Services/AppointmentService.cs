using LushSalonAPI.DTOs;
using LushSalonAPI.Models;

namespace LushSalonAPI.Services
{
    /// <summary>
    /// Service for managing appointments with in-memory storage
    /// Handles booking, rescheduling, cancellation, and conflict detection
    /// </summary>
    public interface IAppointmentService
    {
        Task<AppointmentResponseDto?> CreateAppointment(int customerId, CreateAppointmentDto appointmentDto);
        Task<List<AppointmentResponseDto>> GetCustomerAppointments(int customerId);
        Task<List<AppointmentResponseDto>> GetStaffAppointments(int staffId);
        Task<List<AppointmentResponseDto>> GetAllAppointments();
        Task<bool> UpdateAppointmentStatus(int appointmentId, string status);
        Task<bool> CancelAppointment(int appointmentId, int userId);
        Task<bool> CheckAvailability(int serviceId, DateTime date, TimeSpan time, int? staffId);
    }

    public class AppointmentService : IAppointmentService
    {
        private static List<Appointment> _appointments = new();
        private static List<Service> _services = new()
        {
            new Service { ServiceId = 1, ServiceName = "Haircut", Description = "Professional haircut and styling", Price = 30.00m, Duration = 30, IsActive = true },
            new Service { ServiceId = 2, ServiceName = "Hair Coloring", Description = "Full hair coloring service", Price = 80.00m, Duration = 120, IsActive = true },
            new Service { ServiceId = 3, ServiceName = "Facial Treatment", Description = "Rejuvenating facial treatment", Price = 50.00m, Duration = 60, IsActive = true },
            new Service { ServiceId = 4, ServiceName = "Manicure", Description = "Complete manicure service", Price = 25.00m, Duration = 45, IsActive = true },
            new Service { ServiceId = 5, ServiceName = "Pedicure", Description = "Relaxing pedicure service", Price = 35.00m, Duration = 60, IsActive = true },
            new Service { ServiceId = 6, ServiceName = "Spa Package", Description = "Complete spa experience", Price = 150.00m, Duration = 180, IsActive = true }
        };

        public Task<AppointmentResponseDto?> CreateAppointment(int customerId, CreateAppointmentDto appointmentDto)
        {
            // Parse time
            if (!TimeSpan.TryParse(appointmentDto.AppointmentTime, out TimeSpan appointmentTime))
            {
                return Task.FromResult<AppointmentResponseDto?>(null);
            }

            // Check if service exists
            var service = _services.FirstOrDefault(s => s.ServiceId == appointmentDto.ServiceId && s.IsActive);
            if (service == null)
            {
                return Task.FromResult<AppointmentResponseDto?>(null);
            }

            // Check for conflicts
            bool isAvailable = CheckAvailability(appointmentDto.ServiceId, appointmentDto.AppointmentDate, appointmentTime, appointmentDto.StaffId).Result;
            if (!isAvailable)
            {
                return Task.FromResult<AppointmentResponseDto?>(null);
            }

            // Create appointment
            var appointment = new Appointment
            {
                AppointmentId = _appointments.Any() ? _appointments.Max(a => a.AppointmentId) + 1 : 1,
                CustomerId = customerId,
                ServiceId = appointmentDto.ServiceId,
                StaffId = appointmentDto.StaffId,
                AppointmentDate = appointmentDto.AppointmentDate,
                AppointmentTime = appointmentTime,
                Status = "Pending",
                Notes = appointmentDto.Notes,
                CreatedDate = DateTime.Now
            };

            _appointments.Add(appointment);

            return Task.FromResult<AppointmentResponseDto?>(new AppointmentResponseDto
            {
                AppointmentId = appointment.AppointmentId,
                CustomerName = "Customer",
                ServiceName = service.ServiceName,
                StaffName = appointment.StaffId.HasValue ? "Staff Member" : "Any Available",
                AppointmentDate = appointment.AppointmentDate,
                AppointmentTime = appointment.AppointmentTime.ToString(@"hh\:mm"),
                Status = appointment.Status,
                Notes = appointment.Notes
            });
        }

        public Task<List<AppointmentResponseDto>> GetCustomerAppointments(int customerId)
        {
            var appointments = _appointments
                .Where(a => a.CustomerId == customerId)
                .OrderByDescending(a => a.AppointmentDate)
                .Select(a => new AppointmentResponseDto
                {
                    AppointmentId = a.AppointmentId,
                    CustomerName = "Customer",
                    ServiceName = _services.FirstOrDefault(s => s.ServiceId == a.ServiceId)?.ServiceName ?? "Unknown",
                    StaffName = a.StaffId.HasValue ? "Staff Member" : "Any Available",
                    AppointmentDate = a.AppointmentDate,
                    AppointmentTime = a.AppointmentTime.ToString(@"hh\:mm"),
                    Status = a.Status,
                    Notes = a.Notes
                })
                .ToList();

            return Task.FromResult(appointments);
        }

        public Task<List<AppointmentResponseDto>> GetStaffAppointments(int staffId)
        {
            var appointments = _appointments
                .Where(a => a.StaffId == staffId)
                .OrderByDescending(a => a.AppointmentDate)
                .Select(a => new AppointmentResponseDto
                {
                    AppointmentId = a.AppointmentId,
                    CustomerName = "Customer",
                    ServiceName = _services.FirstOrDefault(s => s.ServiceId == a.ServiceId)?.ServiceName ?? "Unknown",
                    StaffName = "Staff Member",
                    AppointmentDate = a.AppointmentDate,
                    AppointmentTime = a.AppointmentTime.ToString(@"hh\:mm"),
                    Status = a.Status,
                    Notes = a.Notes
                })
                .ToList();

            return Task.FromResult(appointments);
        }

        public Task<List<AppointmentResponseDto>> GetAllAppointments()
        {
            var appointments = _appointments
                .OrderByDescending(a => a.AppointmentDate)
                .Select(a => new AppointmentResponseDto
                {
                    AppointmentId = a.AppointmentId,
                    CustomerName = "Customer",
                    ServiceName = _services.FirstOrDefault(s => s.ServiceId == a.ServiceId)?.ServiceName ?? "Unknown",
                    StaffName = a.StaffId.HasValue ? "Staff Member" : "Any Available",
                    AppointmentDate = a.AppointmentDate,
                    AppointmentTime = a.AppointmentTime.ToString(@"hh\:mm"),
                    Status = a.Status,
                    Notes = a.Notes
                })
                .ToList();

            return Task.FromResult(appointments);
        }

        public Task<bool> UpdateAppointmentStatus(int appointmentId, string status)
        {
            var appointment = _appointments.FirstOrDefault(a => a.AppointmentId == appointmentId);
            if (appointment == null)
            {
                return Task.FromResult(false);
            }

            appointment.Status = status;
            return Task.FromResult(true);
        }

        public Task<bool> CancelAppointment(int appointmentId, int userId)
        {
            var appointment = _appointments.FirstOrDefault(a => a.AppointmentId == appointmentId);
            if (appointment == null)
            {
                return Task.FromResult(false);
            }

            appointment.Status = "Cancelled";
            return Task.FromResult(true);
        }

        public Task<bool> CheckAvailability(int serviceId, DateTime date, TimeSpan time, int? staffId)
        {
            var service = _services.FirstOrDefault(s => s.ServiceId == serviceId);
            if (service == null)
            {
                return Task.FromResult(false);
            }

            var endTime = time.Add(TimeSpan.FromMinutes(service.Duration));

            var conflicts = _appointments.Any(a =>
                a.AppointmentDate.Date == date.Date &&
                a.ServiceId == serviceId &&
                (!staffId.HasValue || a.StaffId == staffId) &&
                a.Status != "Cancelled" &&
                !(time >= a.AppointmentTime.Add(TimeSpan.FromMinutes(service.Duration)) || 
                  endTime <= a.AppointmentTime)
            );

            return Task.FromResult(!conflicts);
        }
    }
}
