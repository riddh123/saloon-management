using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LushSalonAPI.Models;
using LushSalonAPI.Data;

namespace LushSalonAPI.Controllers
{
    /// <summary>
    /// Appointments API Controller
    /// Manages CRUD operations for Appointment/Booking entity
    /// Saves all appointments to SQL Server database
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AppointmentsController : ControllerBase
    {
        private readonly SalonContext _context;

        /// <summary>
        /// Constructor for dependency injection of SalonContext
        /// </summary>
        public AppointmentsController(SalonContext context)
        {
            _context = context;
        }

        /// <summary>
        /// POST: api/appointments
        /// Creates a new appointment in the database
        /// Frontend calls this when customer books a service
        /// </summary>
        [HttpPost]
        public async Task<ActionResult> CreateAppointment([FromBody] CreateAppointmentRequest request)
        {
            try
            {
                // Validate input
                if (request.CustomerId <= 0 || 
                    string.IsNullOrWhiteSpace(request.Service) || 
                    request.BookingDate == default)
                {
                    return BadRequest(new { message = "CustomerId, Service, and BookingDate are required" });
                }

                // Check if customer exists
                var customer = await _context.Customers.FindAsync(request.CustomerId);
                if (customer == null)
                {
                    return BadRequest(new { message = "Customer not found" });
                }

                // Create new appointment/booking
                var booking = new Booking
                {
                    CustomerId = request.CustomerId,
                    Service = request.Service,
                    BookingDate = request.BookingDate,
                    Status = "Pending",
                    Notes = request.Notes,
                    CreatedAt = DateTime.Now
                };

                _context.Bookings.Add(booking);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetCustomerAppointments), new { customerId = request.CustomerId }, booking);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error creating appointment", error = ex.Message });
            }
        }

        /// <summary>
        /// GET: api/appointments/customer?customerId={id}
        /// Retrieves all appointments for a specific customer
        /// Frontend calls this to show customer's bookings
        /// </summary>
        [HttpGet("customer")]
        public async Task<ActionResult<IEnumerable<Booking>>> GetCustomerAppointments([FromQuery] int customerId)
        {
            try
            {
                if (customerId <= 0)
                {
                    return BadRequest(new { message = "Valid CustomerId is required" });
                }

                var appointments = await _context.Bookings
                    .Where(b => b.CustomerId == customerId)
                    .Include(b => b.Customer)
                    .OrderByDescending(b => b.BookingDate)
                    .ToListAsync();

                return Ok(appointments);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving appointments", error = ex.Message });
            }
        }

        /// <summary>
        /// GET: api/appointments/staff
        /// Retrieves all appointments (for staff view)
        /// </summary>
        [HttpGet("staff")]
        public async Task<ActionResult<IEnumerable<Booking>>> GetStaffAppointments()
        {
            try
            {
                var appointments = await _context.Bookings
                    .Include(b => b.Customer)
                    .OrderBy(b => b.BookingDate)
                    .ToListAsync();

                return Ok(appointments);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving appointments", error = ex.Message });
            }
        }

        /// <summary>
        /// GET: api/appointments/all
        /// Retrieves all appointments (admin view)
        /// </summary>
        [HttpGet("all")]
        public async Task<ActionResult<IEnumerable<Booking>>> GetAllAppointments()
        {
            try
            {
                var appointments = await _context.Bookings
                    .Include(b => b.Customer)
                    .OrderByDescending(b => b.CreatedAt)
                    .ToListAsync();

                return Ok(appointments);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving appointments", error = ex.Message });
            }
        }

        /// <summary>
        /// PUT: api/appointments/{id}/status
        /// Updates the status of an appointment
        /// Staff/Admin call this to confirm or complete appointments
        /// </summary>
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateAppointmentStatus(int id, [FromBody] UpdateStatusRequest request)
        {
            try
            {
                var booking = await _context.Bookings.FindAsync(id);

                if (booking == null)
                {
                    return NotFound(new { message = $"Appointment with ID {id} not found" });
                }

                if (string.IsNullOrWhiteSpace(request.Status))
                {
                    return BadRequest(new { message = "Status is required" });
                }

                booking.Status = request.Status;
                _context.Bookings.Update(booking);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Appointment status updated successfully", booking });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error updating appointment status", error = ex.Message });
            }
        }

        /// <summary>
        /// PUT: api/appointments/{id}/cancel
        /// Cancels an appointment
        /// Customer calls this to cancel their booking
        /// </summary>
        [HttpPut("{id}/cancel")]
        public async Task<IActionResult> CancelAppointment(int id)
        {
            try
            {
                var booking = await _context.Bookings.FindAsync(id);

                if (booking == null)
                {
                    return NotFound(new { message = $"Appointment with ID {id} not found" });
                }

                booking.Status = "Cancelled";
                _context.Bookings.Update(booking);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Appointment cancelled successfully" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error cancelling appointment", error = ex.Message });
            }
        }

        /// <summary>
        /// GET: api/appointments/check-availability
        /// Checks if a time slot is available for booking
        /// </summary>
        [HttpGet("check-availability")]
        public async Task<IActionResult> CheckAvailability([FromQuery] string service, [FromQuery] DateTime bookingDate)
        {
            try
            {
                // Count confirmed appointments for this service at this date
                var conflictingAppointments = await _context.Bookings
                    .Where(b => b.Service == service && 
                           b.BookingDate.Date == bookingDate.Date &&
                           b.Status == "Confirmed")
                    .CountAsync();

                // Simple availability check: allow max 5 appointments per service per day
                bool isAvailable = conflictingAppointments < 5;

                return Ok(new { isAvailable, bookedCount = conflictingAppointments });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error checking availability", error = ex.Message });
            }
        }
    }

    /// <summary>
    /// Request model for creating a new appointment
    /// </summary>
    public class CreateAppointmentRequest
    {
        public int CustomerId { get; set; }
        public string Service { get; set; } = string.Empty;
        public DateTime BookingDate { get; set; }
        public string Notes { get; set; } = string.Empty;
    }

    /// <summary>
    /// Request model for updating appointment status
    /// </summary>
    public class UpdateStatusRequest
    {
        public string Status { get; set; } = string.Empty;
    }
}
