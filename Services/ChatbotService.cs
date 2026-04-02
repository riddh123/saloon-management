using LushSalonAPI.DTOs;
using LushSalonAPI.Models;

namespace LushSalonAPI.Services
{
    /// <summary>
    /// Chatbot service for automated customer support with in-memory storage
    /// Uses rule-based logic to match user queries with FAQ data
    /// </summary>
    public interface IChatbotService
    {
        Task<ChatResponseDto> ProcessMessage(ChatMessageDto messageDto);
        Task<List<FAQ>> GetAllFAQs();
    }

    public class ChatbotService : IChatbotService
    {
        private static List<FAQ> _faqs = new()
        {
            new FAQ { FAQId = 1, Question = "What are your operating hours?", Answer = "We are open Monday to Saturday from 10:00 AM to 8:00 PM, and Sunday from 11:00 AM to 6:00 PM.", Category = "Timings", Status = "Active", DisplayOrder = 1 },
            new FAQ { FAQId = 2, Question = "How do I book an appointment?", Answer = "You can book an appointment through our website, mobile app, or by calling us directly at our salon.", Category = "Booking", Status = "Active", DisplayOrder = 2 },
            new FAQ { FAQId = 3, Question = "What services do you offer?", Answer = "We offer haircuts, hair coloring, facial treatments, manicures, pedicures, spa packages, and more. Check our services page for details.", Category = "Services", Status = "Active", DisplayOrder = 3 },
            new FAQ { FAQId = 4, Question = "Do you accept walk-ins?", Answer = "Yes, we accept walk-ins, but appointments are recommended to ensure availability.", Category = "Booking", Status = "Active", DisplayOrder = 4 },
            new FAQ { FAQId = 5, Question = "What is your cancellation policy?", Answer = "Please cancel at least 24 hours in advance. Late cancellations may incur a fee.", Category = "Policy", Status = "Active", DisplayOrder = 5 },
            new FAQ { FAQId = 6, Question = "Do you offer gift cards?", Answer = "Yes, we offer gift cards in various denominations. Perfect for gifting!", Category = "Services", Status = "Active", DisplayOrder = 6 },
            new FAQ { FAQId = 7, Question = "What payment methods do you accept?", Answer = "We accept cash, credit cards, debit cards, and digital payment methods.", Category = "Payment", Status = "Active", DisplayOrder = 7 },
            new FAQ { FAQId = 8, Question = "Where is your salon located?", Answer = "We are located at 123 Beauty Street, Downtown. Check our contact page for directions.", Category = "General", Status = "Active", DisplayOrder = 8 }
        };

        private static List<ChatHistory> _chatHistory = new();

        public Task<ChatResponseDto> ProcessMessage(ChatMessageDto messageDto)
        {
            var sessionId = messageDto.SessionId ?? Guid.NewGuid().ToString();
            var userMessage = messageDto.Message.ToLower().Trim();

            // Get bot response
            var response = GetBotResponse(userMessage);

            // Save chat history
            var chatHistory = new ChatHistory
            {
                ChatHistoryId = _chatHistory.Any() ? _chatHistory.Max(c => c.ChatHistoryId) + 1 : 1,
                UserId = messageDto.UserId,
                UserMessage = messageDto.Message,
                BotResponse = response,
                SessionId = sessionId,
                Timestamp = DateTime.Now
            };

            _chatHistory.Add(chatHistory);

            return Task.FromResult(new ChatResponseDto
            {
                Response = response,
                SessionId = sessionId,
                Timestamp = DateTime.Now
            });
        }

        public Task<List<FAQ>> GetAllFAQs()
        {
            return Task.FromResult(_faqs.Where(f => f.Status == "Active").OrderBy(f => f.DisplayOrder).ToList());
        }

        private string GetBotResponse(string userMessage)
        {
            // Rule-based chatbot logic

            // 1. Greetings
            if (ContainsAny(userMessage, new[] { "hello", "hi", "hey", "good morning", "good afternoon", "good evening" }))
            {
                return "Hello! Welcome to Lush Salon. How can I assist you today? You can ask about our services, pricing, timings, or booking appointments.";
            }

            // 2. Thanks/goodbye
            if (ContainsAny(userMessage, new[] { "thank", "thanks", "bye", "goodbye" }))
            {
                return "You're welcome! Thank you for choosing Lush Salon. Have a great day!";
            }

            // 3. Booking queries
            if (ContainsAny(userMessage, new[] { "book", "appointment", "schedule", "reserve" }))
            {
                var faq = _faqs.FirstOrDefault(f => f.Category == "Booking" && f.Status == "Active");
                return faq?.Answer ?? "You can book an appointment through our website or by calling our salon.";
            }

            // 4. Timing queries
            if (ContainsAny(userMessage, new[] { "time", "timing", "hours", "open", "close" }))
            {
                var faq = _faqs.FirstOrDefault(f => f.Category == "Timings" && f.Status == "Active");
                return faq?.Answer ?? "We are open Monday to Saturday from 10:00 AM to 8:00 PM, and Sunday from 11:00 AM to 6:00 PM.";
            }

            // 5. Service queries
            if (ContainsAny(userMessage, new[] { "service", "offer", "treatment", "haircut", "facial", "spa", "makeup" }))
            {
                var faq = _faqs.FirstOrDefault(f => f.Category == "Services" && f.Status == "Active");
                return faq?.Answer ?? "We offer haircuts, hair coloring, facial treatments, and more. Please visit our services page for details.";
            }

            // 6. Price queries
            if (ContainsAny(userMessage, new[] { "price", "cost", "charge", "fee", "how much" }))
            {
                return "Our prices vary by service. Haircuts start at $30, facials at $50, and spa packages at $150. Would you like details on a specific service?";
            }

            // 7. Payment queries
            if (ContainsAny(userMessage, new[] { "payment", "pay", "card", "cash" }))
            {
                var faq = _faqs.FirstOrDefault(f => f.Category == "Payment" && f.Status == "Active");
                return faq?.Answer ?? "We accept cash, credit cards, debit cards, and digital payments.";
            }

            // 8. Cancellation queries
            if (ContainsAny(userMessage, new[] { "cancel", "cancellation", "refund" }))
            {
                var faq = _faqs.FirstOrDefault(f => f.Category == "Policy" && f.Status == "Active");
                return faq?.Answer ?? "Please cancel at least 24 hours in advance to avoid fees.";
            }

            // 9. Location queries
            if (ContainsAny(userMessage, new[] { "location", "address", "where", "direction" }))
            {
                var faq = _faqs.FirstOrDefault(f => f.Category == "General" && f.Status == "Active");
                return faq?.Answer ?? "We are located at 123 Beauty Street, Downtown.";
            }

            // Default response
            return "I'm here to help! You can ask me about our services, timings, booking appointments, pricing, or policies. What would you like to know?";
        }

        private bool ContainsAny(string text, string[] keywords)
        {
            return keywords.Any(keyword => text.Contains(keyword, StringComparison.OrdinalIgnoreCase));
        }
    }
}
