using Microsoft.AspNetCore.Mvc;
using LushSalonAPI.DTOs;
using LushSalonAPI.Services;

namespace LushSalonAPI.Controllers
{
    /// <summary>
    /// Chatbot controller for handling customer queries
    /// Provides AI-powered responses based on FAQ database
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class ChatbotController : ControllerBase
    {
        private readonly IChatbotService _chatbotService;

        public ChatbotController(IChatbotService chatbotService)
        {
            _chatbotService = chatbotService;
        }

        /// <summary>
        /// Process chat message and get bot response
        /// </summary>
        [HttpPost("message")]
        public async Task<IActionResult> SendMessage([FromBody] ChatMessageDto messageDto)
        {
            if (string.IsNullOrWhiteSpace(messageDto.Message))
            {
                return BadRequest(new { message = "Message cannot be empty" });
            }

            var response = await _chatbotService.ProcessMessage(messageDto);

            return Ok(response);
        }

        /// <summary>
        /// Get all FAQs
        /// </summary>
        [HttpGet("faqs")]
        public async Task<IActionResult> GetFAQs()
        {
            var faqs = await _chatbotService.GetAllFAQs();
            return Ok(faqs);
        }
    }
}
