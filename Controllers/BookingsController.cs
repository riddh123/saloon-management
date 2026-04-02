using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LushSalonAPI.Models;
using LushSalonAPI.Data;

namespace LushSalonAPI.Controllers
{
    /// <summary>
    /// Bookings API Controller
    /// Manages CRUD operations for Booking entity
    /// Handles customer bookings for salon services
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class BookingsController : ControllerBase
    {
        private readonly SalonContext _context;

        /// <summary>
        /// Constructor for dependency injection of SalonContext
        /// </summary>
        public BookingsController(SalonContext context)
        {
            _context = context;
        }

        /// <summary>
        /// GET: api/bookings
        /// Retrieves all bookings from the database
        /// Includes customer information
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Booking>>> GetAllBookings()
        {
            try
            {
                var bookings = await _context.Bookings
                    .Include(b => b.Customer)
                    .ToListAsync();

                return Ok(bookings);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving bookings", error = ex.Message });
            }
        }

        /// <summary>
        /// GET: api/bookings/{id}
        /// Retrieves a specific booking by ID
        /// Includes customer information
        /// </summary>
        [HttpGet("{id:int}")]
        public async Task<ActionResult<Booking>> GetBookingById(int id)
        {
            try
            {
                var booking = await _context.Bookings
                    .Include(b => b.Customer)
                    .FirstOrDefaultAsync(b => b.BookingId == id);

                if (booking == null)
                {
                    return NotFound(new { message = $"Booking with ID {id} not found" });
                }

                return Ok(booking);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving booking", error = ex.Message });
            }
        }

        /// <summary>
        /// GET: api/bookings/customer/{customerId}
        /// Retrieves all bookings for a specific customer
        /// </summary>
        [HttpGet("customer/{customerId}")]
        public async Task<ActionResult<IEnumerable<Booking>>> GetBookingsByCustomer(int customerId)
        {
            try
            {
                var bookings = await _context.Bookings
                    .Where(b => b.CustomerId == customerId)
                    .Include(b => b.Customer)
                    .ToListAsync();

                return Ok(bookings);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving customer bookings", error = ex.Message });
            }
        }

        /// <summary>
        /// GET: api/bookings/status/{status}
        /// Retrieves all bookings with a specific status
        /// </summary>
        [HttpGet("status/{status}")]
        public async Task<ActionResult<IEnumerable<Booking>>> GetBookingsByStatus(string status)
        {
            try
            {
                var bookings = await _context.Bookings
                    .Where(b => b.Status == status)
                    .Include(b => b.Customer)
                    .ToListAsync();

                return Ok(bookings);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving bookings by status", error = ex.Message });
            }
        }

        /// <summary>
        /// POST: api/bookings
        /// Creates a new booking in the database
        /// Accepts CustomerId, Service, BookingDate, and Status
        /// </summary>
        [HttpPost]
        public async Task<ActionResult<Booking>> CreateBooking([FromBody] CreateBookingRequest request)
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

                var booking = new Booking
                {
                    CustomerId = request.CustomerId,
                    Service = request.Service,
                    BookingDate = request.BookingDate,
                    Status = request.Status ?? "Pending",
                    Notes = request.Notes,
                    CreatedAt = DateTime.Now
                };

                _context.Bookings.Add(booking);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetBookingById), new { id = booking.BookingId }, booking);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error creating booking", error = ex.Message });
            }
        }

        /// <summary>
        /// PUT: api/bookings/{id}
        /// Updates an existing booking's information
        /// Can update Service, BookingDate, Status, and Notes
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateBooking(int id, [FromBody] UpdateBookingRequest request)
        {
            try
            {
                var booking = await _context.Bookings.FindAsync(id);

                if (booking == null)
                {
                    return NotFound(new { message = $"Booking with ID {id} not found" });
                }

                // Update fields if provided
                if (!string.IsNullOrWhiteSpace(request.Service))
                    booking.Service = request.Service;

                if (request.BookingDate != default)
                    booking.BookingDate = request.BookingDate;

                if (!string.IsNullOrWhiteSpace(request.Status))
                    booking.Status = request.Status;

                if (!string.IsNullOrWhiteSpace(request.Notes))
                    booking.Notes = request.Notes;

                _context.Bookings.Update(booking);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Booking updated successfully", booking });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error updating booking", error = ex.Message });
            }
        }

        /// <summary>
        /// PUT: api/bookings/{id}/status
        /// Updates the status of a booking
        /// Common statuses: Pending, Confirmed, Completed, Cancelled
        /// </summary>
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateBookingStatus(int id, [FromBody] UpdateStatusRequest request)
        {
            try
            {
                var booking = await _context.Bookings.FindAsync(id);

                if (booking == null)
                {
                    return NotFound(new { message = $"Booking with ID {id} not found" });
                }

                if (string.IsNullOrWhiteSpace(request.Status))
                {
                    return BadRequest(new { message = "Status is required" });
                }

                booking.Status = request.Status;
                _context.Bookings.Update(booking);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Booking status updated successfully", booking });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error updating booking status", error = ex.Message });
            }
        }

        /// <summary>
        /// DELETE: api/bookings/{id}
        /// Deletes a booking from the database
        /// Hard delete - removes the booking completely
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBooking(int id)
        {
            try
            {
                var booking = await _context.Bookings.FindAsync(id);

                if (booking == null)
                {
                    return NotFound(new { message = $"Booking with ID {id} not found" });
                }

                _context.Bookings.Remove(booking);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Booking deleted successfully" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error deleting booking", error = ex.Message });
            }
        }
    }

    /// <summary>
    /// Request model for creating a new booking
    /// </summary>
    public class CreateBookingRequest
    {
        public int CustomerId { get; set; }
        public string Service { get; set; } = string.Empty;
        public DateTime BookingDate { get; set; }
        public string Status { get; set; } = "Pending";
        public string Notes { get; set; } = string.Empty;
    }

    /// <summary>
    /// Request model for updating an existing booking
    /// </summary>
    public class UpdateBookingRequest
    {
        public string Service { get; set; } = string.Empty;
        public DateTime BookingDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
    }
}
