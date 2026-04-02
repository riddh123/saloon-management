namespace LushSalonAPI.DTOs
{
    /// <summary>
    /// DTO for chatbot messages
    /// </summary>
    public class ChatMessageDto
    {
        public string Message { get; set; } = string.Empty;
        public int? UserId { get; set; }
        public string? SessionId { get; set; }
    }

    /// <summary>
    /// DTO for chatbot response
    /// </summary>
    public class ChatResponseDto
    {
        public string Response { get; set; } = string.Empty;
        public string SessionId { get; set; } = string.Empty;
        public DateTime Timestamp { get; set; }
    }
}
