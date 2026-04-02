// SalonController - Main API endpoints for the Salon Management System
// Handles customer and booking operations through REST API endpoints

using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LushSalonAPI.Data;
using LushSalonAPI.Models;

namespace LushSalonAPI.Controllers
{
    /// <summary>
    /// SalonController provides REST API endpoints for managing customers and bookings
    /// Base route: /api/salon
    /// Supports operations like retrieving customers, adding new customers, and managing bookings
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class SalonController : ControllerBase
    {
        // Dependency injection of SalonContext
        // This allows the controller to access the database
        private readonly SalonContext _context;
        private readonly ILogger<SalonController> _logger;

        /// <summary>
        /// Constructor - initializes the controller with SalonContext
        /// The context is injected via dependency injection in Program.cs
        /// </summary>
        /// <param name="context">The SalonContext for database access</param>
        /// <param name="logger">Logger for logging operations</param>
        public SalonController(SalonContext context, ILogger<SalonController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// GET: api/salon/customers
        /// Retrieves all customers from the database
        /// </summary>
        /// <returns>
        /// Returns 200 OK with a list of all customers
        /// If no customers exist, returns an empty list
        /// </returns>
        [HttpGet("customers")]
        public async Task<ActionResult<IEnumerable<Customer>>> GetAllCustomers()
        {
            try
            {
                // Fetch all customers from the Customers table
                // Include their associated bookings for complete data
                var customers = await _context.Customers
                    .Include(c => c.Bookings)
                    .ToListAsync();

                _logger.LogInformation($"Retrieved {customers.Count} customers from database");
                return Ok(customers);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving customers");
                return StatusCode(500, new { message = "Error retrieving customers", error = ex.Message });
            }
        }

        /// <summary>
        /// GET: api/salon/customers/{id}
        /// Retrieves a specific customer by their ID along with their bookings
        /// </summary>
        /// <param name="id">The CustomerId to retrieve</param>
        /// <returns>
        /// Returns 200 OK with the customer details if found
        /// Returns 404 Not Found if customer doesn't exist
        /// </returns>
        [HttpGet("customers/{id}")]
        public async Task<ActionResult<Customer>> GetCustomerById(int id)
        {
            try
            {
                // Query the database for a customer with the specified ID
                var customer = await _context.Customers
                    .Include(c => c.Bookings)
                    .FirstOrDefaultAsync(c => c.CustomerId == id);

                // If customer not found, return 404
                if (customer == null)
                {
                    _logger.LogWarning($"Customer with ID {id} not found");
                    return NotFound(new { message = $"Customer with ID {id} not found" });
                }

                _logger.LogInformation($"Retrieved customer with ID {id}");
                return Ok(customer);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error retrieving customer with ID {id}");
                return StatusCode(500, new { message = "Error retrieving customer", error = ex.Message });
            }
        }

        /// <summary>
        /// POST: api/salon/addCustomer
        /// Adds a new customer to the database
        /// </summary>
        /// <param name="customer">Customer object with Name, Phone, and Email</param>
        /// <returns>
        /// Returns 201 Created with the newly created customer and its ID
        /// Returns 400 Bad Request if the customer data is invalid
        /// Returns 500 Internal Server Error if database operation fails
        /// </returns>
        [HttpPost("addCustomer")]
        public async Task<ActionResult<Customer>> AddCustomer([FromBody] Customer customer)
        {
            try
            {
                // Validate that the customer object is not null
                if (customer == null)
                {
                    return BadRequest(new { message = "Customer data is required" });
                }

                // Validate model state (checks data annotations on the model)
                if (!ModelState.IsValid)
                {
                    return BadRequest(new { message = "Invalid customer data", errors = ModelState });
                }

                // Check if email already exists in the database
                var existingCustomer = await _context.Customers
                    .FirstOrDefaultAsync(c => c.Email == customer.Email);

                if (existingCustomer != null)
                {
                    return BadRequest(new { message = "A customer with this email already exists" });
                }

                // Add the new customer to the context
                _context.Customers.Add(customer);

                // Save changes to the database
                await _context.SaveChangesAsync();

                _logger.LogInformation($"New customer added: {customer.Name} (ID: {customer.CustomerId})");

                // Return 201 Created with the new customer and its location URI
                return CreatedAtAction(nameof(GetCustomerById), new { id = customer.CustomerId }, customer);
            }
            catch (DbUpdateException dbEx)
            {
                _logger.LogError(dbEx, "Database error while adding customer");
                return StatusCode(500, new { message = "Database error while adding customer", error = dbEx.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error adding customer");
                return StatusCode(500, new { message = "Error adding customer", error = ex.Message });
            }
        }

        /// <summary>
        /// GET: api/salon/bookings
        /// Retrieves all bookings from the database
        /// </summary>
        /// <returns>
        /// Returns 200 OK with a list of all bookings including customer information
        /// </returns>
        [HttpGet("bookings")]
        public async Task<ActionResult<IEnumerable<Booking>>> GetAllBookings()
        {
            try
            {
                // Fetch all bookings from the Bookings table
                // Include customer information for complete context
                var bookings = await _context.Bookings
                    .Include(b => b.Customer)
                    .ToListAsync();

                _logger.LogInformation($"Retrieved {bookings.Count} bookings from database");
                return Ok(bookings);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving bookings");
                return StatusCode(500, new { message = "Error retrieving bookings", error = ex.Message });
            }
        }

        /// <summary>
        /// POST: api/salon/addBooking
        /// Adds a new booking (appointment) to the database
        /// </summary>
        /// <param name="booking">Booking object with CustomerId, Service, BookingDate, and Status</param>
        /// <returns>
        /// Returns 201 Created with the newly created booking
        /// Returns 400 Bad Request if the booking data is invalid
        /// Returns 404 Not Found if the customer doesn't exist
        /// Returns 500 Internal Server Error if database operation fails
        /// </returns>
        [HttpPost("addBooking")]
        public async Task<ActionResult<Booking>> AddBooking([FromBody] Booking booking)
        {
            try
            {
                // Validate that the booking object is not null
                if (booking == null)
                {
                    return BadRequest(new { message = "Booking data is required" });
                }

                // Validate model state
                if (!ModelState.IsValid)
                {
                    return BadRequest(new { message = "Invalid booking data", errors = ModelState });
                }

                // Verify that the customer exists
                var customer = await _context.Customers.FindAsync(booking.CustomerId);
                if (customer == null)
                {
                    return NotFound(new { message = $"Customer with ID {booking.CustomerId} not found" });
                }

                // Validate booking date is in the future
                if (booking.BookingDate <= DateTime.UtcNow)
                {
                    return BadRequest(new { message = "Booking date must be in the future" });
                }

                // Add the new booking to the context
                _context.Bookings.Add(booking);

                // Save changes to the database
                await _context.SaveChangesAsync();

                _logger.LogInformation($"New booking added: {booking.Service} for customer ID {booking.CustomerId}");

                // Return 201 Created with the new booking
                return CreatedAtAction(nameof(GetAllBookings), booking);
            }
            catch (DbUpdateException dbEx)
            {
                _logger.LogError(dbEx, "Database error while adding booking");
                return StatusCode(500, new { message = "Database error while adding booking", error = dbEx.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error adding booking");
                return StatusCode(500, new { message = "Error adding booking", error = ex.Message });
            }
        }

        /// <summary>
        /// PUT: api/salon/updateBooking/{id}
        /// Updates an existing booking status or details
        /// </summary>
        /// <param name="id">The BookingId to update</param>
        /// <param name="updatedBooking">Updated booking data</param>
        /// <returns>
        /// Returns 200 OK with the updated booking
        /// Returns 404 Not Found if booking doesn't exist
        /// Returns 400 Bad Request if data is invalid
        /// </returns>
        [HttpPut("updateBooking/{id}")]
        public async Task<ActionResult<Booking>> UpdateBooking(int id, [FromBody] Booking updatedBooking)
        {
            try
            {
                // Find the booking to update
                var booking = await _context.Bookings.FindAsync(id);
                if (booking == null)
                {
                    return NotFound(new { message = $"Booking with ID {id} not found" });
                }

                // Update properties
                booking.Service = updatedBooking.Service ?? booking.Service;
                booking.Status = updatedBooking.Status ?? booking.Status;
                booking.Notes = updatedBooking.Notes ?? booking.Notes;
                if (updatedBooking.BookingDate != default)
                {
                    booking.BookingDate = updatedBooking.BookingDate;
                }

                // Save changes
                await _context.SaveChangesAsync();

                _logger.LogInformation($"Booking with ID {id} updated");
                return Ok(booking);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error updating booking with ID {id}");
                return StatusCode(500, new { message = "Error updating booking", error = ex.Message });
            }
        }

        /// <summary>
        /// DELETE: api/salon/deleteCustomer/{id}
        /// Deletes a customer and their associated bookings from the database
        /// </summary>
        /// <param name="id">The CustomerId to delete</param>
        /// <returns>
        /// Returns 200 OK if deletion is successful
        /// Returns 404 Not Found if customer doesn't exist
        /// Returns 500 Internal Server Error if database operation fails
        /// </returns>
        [HttpDelete("deleteCustomer/{id}")]
        public async Task<IActionResult> DeleteCustomer(int id)
        {
            try
            {
                // Find the customer to delete
                var customer = await _context.Customers
                    .Include(c => c.Bookings)
                    .FirstOrDefaultAsync(c => c.CustomerId == id);

                if (customer == null)
                {
                    return NotFound(new { message = $"Customer with ID {id} not found" });
                }

                // Remove the customer (associated bookings will be deleted due to cascade delete)
                _context.Customers.Remove(customer);

                // Save changes
                await _context.SaveChangesAsync();

                _logger.LogInformation($"Customer with ID {id} deleted");
                return Ok(new { message = $"Customer with ID {id} successfully deleted" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error deleting customer with ID {id}");
                return StatusCode(500, new { message = "Error deleting customer", error = ex.Message });
            }
        }
    }
}
