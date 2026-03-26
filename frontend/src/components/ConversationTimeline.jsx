import { eventText } from '../utils/conversationTimeline'

export default function ConversationTimeline({ timeline }) {
  return (
    <div className="messages-container">
      {timeline.map((item) => {
        if (item.kind === 'event') {
          return (
            <div key={`event-${item.id}`} className="event-banner" role="status" aria-live="polite">
              {eventText(item.data)}
            </div>
          )
        }

        const msg = item.data
        return (
          <div key={msg.message_id} className={`message-bubble ${msg.sender}`}>
            <div className="message-sender">{msg.sender}</div>
            <div className="message-text">{msg.message_text}</div>
            <div className="message-time">
              {new Date(msg.message_timestamp).toLocaleString([], {
                dateStyle: 'short',
                timeStyle: 'short',
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}