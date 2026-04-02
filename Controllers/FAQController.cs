using Microsoft.AspNetCore.Mvc;
using LushSalonAPI.Models;

namespace LushSalonAPI.Controllers
{
    /// <summary>
    /// FAQ controller for managing frequently asked questions
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class FAQController : ControllerBase
    {
        private static List<FAQ> _faqs = new()
        {
            new FAQ { FAQId = 1, Question = "What are your operating hours?", Answer = "We are open Monday to Saturday from 10:00 AM to 8:00 PM, and Sunday from 11:00 AM to 6:00 PM.", Category = "Timings", Status = "Active", DisplayOrder = 1 },
            new FAQ { FAQId = 2, Question = "How do I book an appointment?", Answer = "You can book an appointment through our website, mobile app, or by calling us directly at our salon.", Category = "Booking", Status = "Active", DisplayOrder = 2 },
            new FAQ { FAQId = 3, Question = "What services do you offer?", Answer = "We offer haircuts, hair coloring, facial treatments, manicures, pedicures, spa packages, bridal makeup, and more.", Category = "Services", Status = "Active", DisplayOrder = 3 },
            new FAQ { FAQId = 4, Question = "Do you accept walk-ins?", Answer = "Yes, we accept walk-ins, but appointments are recommended to ensure availability.", Category = "Booking", Status = "Active", DisplayOrder = 4 },
            new FAQ { FAQId = 5, Question = "What is your cancellation policy?", Answer = "Please cancel at least 24 hours in advance. Late cancellations may incur a fee.", Category = "Policy", Status = "Active", DisplayOrder = 5 },
            new FAQ { FAQId = 6, Question = "Do you offer gift cards?", Answer = "Yes, we offer gift cards in various denominations. Perfect for gifting!", Category = "Services", Status = "Active", DisplayOrder = 6 },
            new FAQ { FAQId = 7, Question = "What payment methods do you accept?", Answer = "We accept cash, credit cards, debit cards, and digital payment methods like PayPal and Venmo.", Category = "Payment", Status = "Active", DisplayOrder = 7 },
            new FAQ { FAQId = 8, Question = "Where is your salon located?", Answer = "We are located at 123 Beauty Street, Downtown. Check our contact page for detailed directions.", Category = "General", Status = "Active", DisplayOrder = 8 }
        };

        [HttpGet("")]
        public IActionResult GetAllFAQs()
        {
            var faqs = _faqs
                .Where(f => f.Status == "Active")
                .OrderBy(f => f.DisplayOrder)
                .ThenBy(f => f.Category)
                .ToList();

            return Ok(faqs);
        }

        [HttpGet("category/{category}")]
        public IActionResult GetFAQsByCategory(string category)
        {
            var faqs = _faqs
                .Where(f => f.Category == category && f.Status == "Active")
                .OrderBy(f => f.DisplayOrder)
                .ToList();

            return Ok(faqs);
        }

        [HttpGet("{id:int}")]
        public IActionResult GetFAQById(int id)
        {
            var faq = _faqs.FirstOrDefault(f => f.FAQId == id);
            
            if (faq == null)
            {
                return NotFound(new { message = "FAQ not found" });
            }

            return Ok(faq);
        }

        [HttpPost("")]
        public IActionResult CreateFAQ([FromBody] FAQ faq)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            faq.FAQId = _faqs.Any() ? _faqs.Max(f => f.FAQId) + 1 : 1;
            faq.Status = "Active";
            _faqs.Add(faq);

            return CreatedAtAction(nameof(GetFAQById), new { id = faq.FAQId }, faq);
        }

        [HttpPut("{id}")]
        public IActionResult UpdateFAQ(int id, [FromBody] FAQ faq)
        {
            var existingFAQ = _faqs.FirstOrDefault(f => f.FAQId == id);
            
            if (existingFAQ == null)
            {
                return NotFound(new { message = "FAQ not found" });
            }

            existingFAQ.Question = faq.Question;
            existingFAQ.Answer = faq.Answer;
            existingFAQ.Category = faq.Category;
            existingFAQ.DisplayOrder = faq.DisplayOrder;
            existingFAQ.Status = faq.Status;

            return Ok(existingFAQ);
        }

        [HttpDelete("{id}")]
        public IActionResult DeleteFAQ(int id)
        {
            var faq = _faqs.FirstOrDefault(f => f.FAQId == id);
            
            if (faq == null)
            {
                return NotFound(new { message = "FAQ not found" });
            }

            faq.Status = "Inactive";
            return Ok(new { message = "FAQ deleted successfully" });
        }
    }
}
