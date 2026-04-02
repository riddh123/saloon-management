using Microsoft.AspNetCore.Mvc;
using LushSalonAPI.Data;
using LushSalonAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace LushSalonAPI.Controllers
{
    /// <summary>
    /// Admin controller for managing appointments, approvals, and overall salon operations
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly SalonContext _context;

        public AdminController(SalonContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Get all pending bookings awaiting admin approval
        /// </summary>
        [HttpGet("pending-bookings")]
        public async Task<IActionResult> GetPendingBookings()
        {
            try
            {
                var pendingBookings = await _context.Bookings
                    .Where(b => b.Status == "Pending")
                    .Include(b => b.Customer)
                    .OrderBy(b => b.BookingDate)
                    .ToListAsync();

                if (!pendingBookings.Any())
                {
                    return Ok(new { message = "No pending bookings", data = new List<object>() });
                }

                return Ok(new
                {
                    message = "Pending bookings retrieved successfully",
                    count = pendingBookings.Count,
                    data = pendingBookings.Select(b => new
                    {
                        b.BookingId,
                        b.CustomerId,
                        CustomerName = b.Customer?.Name ?? "Unknown",
                        CustomerEmail = b.Customer?.Email ?? "N/A",
                        CustomerPhone = b.Customer?.Phone ?? "N/A",
                        b.Service,
                        b.BookingDate,
                        b.Status,
                        b.Notes,
                        b.CreatedAt
                    })
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Error retrieving pending bookings", error = ex.Message });
            }
        }

        /// <summary>
        /// Approve a pending booking
        /// </summary>
        [HttpPut("approve-booking/{bookingId}")]
        public async Task<IActionResult> ApproveBooking(int bookingId)
        {
            try
            {
                var booking = await _context.Bookings.FindAsync(bookingId);

                if (booking == null)
                {
                    return NotFound(new { message = "Booking not found" });
                }

                if (booking.Status != "Pending")
                {
                    return BadRequest(new { message = $"Cannot approve booking with status: {booking.Status}" });
                }

                booking.Status = "Confirmed";
                _context.Bookings.Update(booking);
                await _context.SaveChangesAsync();

                return Ok(new
                {
                    message = "Booking approved successfully",
                    data = new
                    {
                        booking.BookingId,
                        booking.CustomerId,
                        booking.Service,
                        booking.BookingDate,
                        booking.Status,
                        ApprovedAt = DateTime.Now
                    }
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Error approving booking", error = ex.Message });
            }
        }

        /// <summary>
        /// Reject a pending booking
        /// </summary>
        [HttpPut("reject-booking/{bookingId}")]
        public async Task<IActionResult> RejectBooking(int bookingId, [FromBody] RejectBookingRequest request)
        {
            try
            {
                var booking = await _context.Bookings.FindAsync(bookingId);

                if (booking == null)
                {
                    return NotFound(new { message = "Booking not found" });
                }

                if (booking.Status != "Pending")
                {
                    return BadRequest(new { message = $"Cannot reject booking with status: {booking.Status}" });
                }

                booking.Status = "Cancelled";
                booking.Notes = $"Rejected by admin - {request.Reason}";
                _context.Bookings.Update(booking);
                await _context.SaveChangesAsync();

                return Ok(new
                {
                    message = "Booking rejected successfully",
                    data = new
                    {
                        booking.BookingId,
                        booking.CustomerId,
                        booking.Service,
                        booking.BookingDate,
                        booking.Status,
                        RejectionReason = request.Reason,
                        RejectedAt = DateTime.Now
                    }
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Error rejecting booking", error = ex.Message });
            }
        }

        /// <summary>
        /// Get all bookings with optional status filter
        /// </summary>
        [HttpGet("all-bookings")]
        public async Task<IActionResult> GetAllBookings([FromQuery] string? status)
        {
            try
            {
                var query = _context.Bookings.Include(b => b.Customer).AsQueryable();

                if (!string.IsNullOrEmpty(status))
                {
                    query = query.Where(b => b.Status == status);
                }

                var bookings = await query
                    .OrderByDescending(b => b.CreatedAt)
                    .ToListAsync();

                return Ok(new
                {
                    message = "Bookings retrieved successfully",
                    count = bookings.Count,
                    filter = string.IsNullOrEmpty(status) ? "All" : status,
                    data = bookings.Select(b => new
                    {
                        b.BookingId,
                        b.CustomerId,
                        CustomerName = b.Customer?.Name ?? "Unknown",
                        b.Service,
                        b.BookingDate,
                        b.Status,
                        b.Notes,
                        b.CreatedAt
                    })
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Error retrieving bookings", error = ex.Message });
            }
        }

        /// <summary>
        /// Get dashboard statistics
        /// </summary>
        [HttpGet("dashboard-stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            try
            {
                var totalBookings = await _context.Bookings.CountAsync();
                var pendingBookings = await _context.Bookings.CountAsync(b => b.Status == "Pending");
                var confirmedBookings = await _context.Bookings.CountAsync(b => b.Status == "Confirmed");
                var completedBookings = await _context.Bookings.CountAsync(b => b.Status == "Completed");
                var cancelledBookings = await _context.Bookings.CountAsync(b => b.Status == "Cancelled");

                var totalServices = await _context.Services.CountAsync(s => s.IsActive);
                var totalCustomers = await _context.Customers.CountAsync();
                var totalUsers = await _context.Users.CountAsync(u => u.IsActive);

                return Ok(new
                {
                    message = "Dashboard statistics retrieved successfully",
                    bookings = new
                    {
                        total = totalBookings,
                        pending = pendingBookings,
                        confirmed = confirmedBookings,
                        completed = completedBookings,
                        cancelled = cancelledBookings
                    },
                    services = totalServices,
                    customers = totalCustomers,
                    users = totalUsers,
                    timestamp = DateTime.Now
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Error retrieving dashboard stats", error = ex.Message });
            }
        }
    }

    /// <summary>
    /// Request model for rejecting bookings
    /// </summary>
    public class RejectBookingRequest
    {
        public string Reason { get; set; } = "Not specified";
    }
}
