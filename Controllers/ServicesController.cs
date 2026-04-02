using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LushSalonAPI.Models;
using LushSalonAPI.Data;

namespace LushSalonAPI.Controllers
{
    /// <summary>
    /// Services API Controller
    /// Manages CRUD operations for Service entity
    /// Endpoints for managing salon services
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class ServicesController : ControllerBase
    {
        private readonly SalonContext _context;

        /// <summary>
        /// Constructor for dependency injection of SalonContext
        /// </summary>
        public ServicesController(SalonContext context)
        {
            _context = context;
        }

        /// <summary>
        /// GET: api/services
        /// Retrieves all active services from the database
        /// Ordered by category and then by service name
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Service>>> GetAllServices()
        {
            try
            {
                var services = await _context.Services
                    .Where(s => s.IsActive)
                    .OrderBy(s => s.Category)
                    .ThenBy(s => s.ServiceName)
                    .ToListAsync();

                return Ok(services);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving services", error = ex.Message });
            }
        }

        /// <summary>
        /// GET: api/services/{id}
        /// Retrieves a specific service by ID
        /// </summary>
        [HttpGet("{id:int}")]
        public async Task<ActionResult<Service>> GetServiceById(int id)
        {
            try
            {
                var service = await _context.Services
                    .FirstOrDefaultAsync(s => s.ServiceId == id);

                if (service == null)
                {
                    return NotFound(new { message = $"Service with ID {id} not found" });
                }

                return Ok(service);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving service", error = ex.Message });
            }
        }

        /// <summary>
        /// GET: api/services/category/{category}
        /// Retrieves all services in a specific category
        /// </summary>
        [HttpGet("category/{category}")]
        public async Task<ActionResult<IEnumerable<Service>>> GetServicesByCategory(string category)
        {
            try
            {
                var services = await _context.Services
                    .Where(s => s.Category == category && s.IsActive)
                    .ToListAsync();

                return Ok(services);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error retrieving services by category", error = ex.Message });
            }
        }

        /// <summary>
        /// POST: api/services
        /// Creates a new service in the database
        /// Accepts ServiceName, Description, Price, Duration, and Category
        /// </summary>
        [HttpPost]
        public async Task<ActionResult<Service>> CreateService([FromBody] CreateServiceRequest request)
        {
            try
            {
                // Validate input
                if (string.IsNullOrWhiteSpace(request.ServiceName) || 
                    request.Price < 0 || request.Duration < 1)
                {
                    return BadRequest(new { message = "ServiceName, Price, and Duration are required and valid" });
                }

                var service = new Service
                {
                    ServiceName = request.ServiceName,
                    Description = request.Description,
                    Price = request.Price,
                    Duration = request.Duration,
                    Category = request.Category,
                    IsActive = true,
                    CreatedDate = DateTime.Now
                };

                _context.Services.Add(service);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetServiceById), new { id = service.ServiceId }, service);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error creating service", error = ex.Message });
            }
        }

        /// <summary>
        /// PUT: api/services/{id}
        /// Updates an existing service's information
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateService(int id, [FromBody] UpdateServiceRequest request)
        {
            try
            {
                var service = await _context.Services.FindAsync(id);

                if (service == null)
                {
                    return NotFound(new { message = $"Service with ID {id} not found" });
                }

                // Update fields if provided
                if (!string.IsNullOrWhiteSpace(request.ServiceName))
                    service.ServiceName = request.ServiceName;

                if (!string.IsNullOrWhiteSpace(request.Description))
                    service.Description = request.Description;

                if (request.Price.HasValue && request.Price >= 0)
                    service.Price = request.Price.Value;

                if (request.Duration.HasValue && request.Duration > 0)
                    service.Duration = request.Duration.Value;

                if (!string.IsNullOrWhiteSpace(request.Category))
                    service.Category = request.Category;

                _context.Services.Update(service);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Service updated successfully", service });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error updating service", error = ex.Message });
            }
        }

        /// <summary>
        /// DELETE: api/services/{id}
        /// Soft deletes a service (sets IsActive to false)
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteService(int id)
        {
            try
            {
                var service = await _context.Services.FindAsync(id);

                if (service == null)
                {
                    return NotFound(new { message = $"Service with ID {id} not found" });
                }

                // Soft delete - just mark as inactive
                service.IsActive = false;
                _context.Services.Update(service);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Service deleted successfully" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error deleting service", error = ex.Message });
            }
        }

        /// <summary>
        /// PATCH: api/services/{id}/toggle-status
        /// Toggles the IsActive status of a service
        /// </summary>
        [HttpPatch("{id}/toggle-status")]
        public async Task<IActionResult> ToggleServiceStatus(int id)
        {
            try
            {
                var service = await _context.Services.FindAsync(id);

                if (service == null)
                {
                    return NotFound(new { message = $"Service with ID {id} not found" });
                }

                service.IsActive = !service.IsActive;
                _context.Services.Update(service);
                await _context.SaveChangesAsync();

                return Ok(new { message = $"Service {(service.IsActive ? "activated" : "deactivated")} successfully", isActive = service.IsActive });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error toggling service status", error = ex.Message });
            }
        }
    }

    /// <summary>
    /// Request model for creating a new service
    /// </summary>
    public class CreateServiceRequest
    {
        public string ServiceName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int Duration { get; set; }
        public string Category { get; set; } = string.Empty;
    }

    /// <summary>
    /// Request model for updating an existing service
    /// </summary>
    public class UpdateServiceRequest
    {
        public string ServiceName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal? Price { get; set; }
        public int? Duration { get; set; }
        public string Category { get; set; } = string.Empty;
    }
}
