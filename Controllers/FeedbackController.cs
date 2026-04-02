using Microsoft.AspNetCore.Mvc;
using LushSalonAPI.Models;

namespace LushSalonAPI.Controllers
{
    /// <summary>
    /// Feedback controller for managing customer feedback and ratings
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class FeedbackController : ControllerBase
    {
        private static List<Feedback> _feedbacks = new()
        {
            new Feedback
            {
                FeedbackId = 1,
                CustomerId = 1,
                ServiceId = 1,
                Rating = 5,
                Comments = "Excellent haircut service and very friendly staff.",
                CreatedDate = DateTime.Now.AddDays(-7)
            },
            new Feedback
            {
                FeedbackId = 2,
                CustomerId = 1,
                ServiceId = 2,
                Rating = 4,
                Comments = "Facial was relaxing and the products felt premium.",
                CreatedDate = DateTime.Now.AddDays(-4)
            },
            new Feedback
            {
                FeedbackId = 3,
                CustomerId = 1,
                ServiceId = 3,
                Rating = 5,
                Comments = "Loved the manicure finish. Will book again.",
                CreatedDate = DateTime.Now.AddDays(-2)
            }
        };

        [HttpPost]
        public IActionResult SubmitFeedback([FromBody] SubmitFeedbackRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var feedback = new Feedback
            {
                FeedbackId = _feedbacks.Any() ? _feedbacks.Max(f => f.FeedbackId) + 1 : 1,
                CustomerId = request.CustomerId,
                ServiceId = request.ServiceId,
                Rating = request.Rating,
                Comments = request.Comment,
                CreatedDate = DateTime.Now
            };

            _feedbacks.Add(feedback);

            return CreatedAtAction(nameof(GetFeedbackById), new { id = feedback.FeedbackId }, feedback);
        }

        [HttpGet]
        public IActionResult GetAllFeedbacks()
        {
            var feedbacks = _feedbacks
                .OrderByDescending(f => f.CreatedDate)
                .ToList();

            return Ok(feedbacks);
        }

        [HttpGet("{id:int}")]
        public IActionResult GetFeedbackById(int id)
        {
            var feedback = _feedbacks.FirstOrDefault(f => f.FeedbackId == id);
            
            if (feedback == null)
            {
                return NotFound(new { message = "Feedback not found" });
            }

            return Ok(feedback);
        }

        [HttpGet("service/{serviceId}")]
        public IActionResult GetFeedbacksByService(int serviceId)
        {
            var feedbacks = _feedbacks
                .Where(f => f.ServiceId == serviceId)
                .OrderByDescending(f => f.CreatedDate)
                .ToList();

            return Ok(feedbacks);
        }

        [HttpGet("customer")]
        public IActionResult GetCustomerFeedbacks([FromQuery] int customerId)
        {
            var feedbacks = _feedbacks
                .Where(f => f.CustomerId == customerId)
                .OrderByDescending(f => f.CreatedDate)
                .ToList();

            return Ok(feedbacks);
        }

        [HttpDelete("{id}")]
        public IActionResult DeleteFeedback(int id)
        {
            var feedback = _feedbacks.FirstOrDefault(f => f.FeedbackId == id);
            
            if (feedback == null)
            {
                return NotFound(new { message = "Feedback not found" });
            }

            _feedbacks.Remove(feedback);
            return Ok(new { message = "Feedback deleted successfully" });
        }
    }

    /// <summary>
    /// Request model for submitting feedback
    /// </summary>
    public class SubmitFeedbackRequest
    {
        public int CustomerId { get; set; }
        public int ServiceId { get; set; }
        public int Rating { get; set; }
        public string Comment { get; set; } = string.Empty;
    }
}
