using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LushSalonAPI.Models
{
    /// <summary>
    /// Chat history entity
    /// Stores conversation between customers and the chatbot
    /// </summary>
    public class ChatHistory
    {
        [Key]
        public int ChatHistoryId { get; set; }

        public int? UserId { get; set; }

        [Required]
        [StringLength(1000)]
        public string UserMessage { get; set; } = string.Empty;

        [Required]
        [StringLength(2000)]
        public string BotResponse { get; set; } = string.Empty;

        public DateTime Timestamp { get; set; } = DateTime.Now;

        [StringLength(50)]
        public string SessionId { get; set; } = string.Empty;
    }
}
