import PatientDetails from "../components/PatientDetails";
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import './Conversations.css'

function Conversations() {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const navigate = useNavigate()

  // Patient details for frontend only
  const patientData = {
    "1": {
      name: "Sarah Johnson",
      email: "sarah.johnson@example.com",
      phone: "07123456789",
      address: "1 High Street, Cardiff CF14 3LV",
      symptoms: "Back Pain",
      priority: "High"
    },
    "2": {
      name: "James Smith",
      email: "james.smith@example.com",
      phone: "07123456780",
      address: "2 Market Road, Cardiff CF24 4GD",
      symptoms: "Neck Pain",
      priority: "Medium"
    },
    "3": {
      name: "Lucy Brown",
      email: "lucy.brown@example.com",
      phone: "07123456781",
      address: "3 Town Lane, Cardiff CF25 9CE",
      symptoms: "Shoulder Pain",
      priority: "Low"
    }
  }

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/conversations/')
      .then((res) => res.json())
      .then((data) => {
        setConversations(data)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Error fetching conversations:', err)
        setLoading(false)
      })
  }, [])


  /* show patient's details */
  const handleSelectConversation = (conversation) => {
  const details = patientData[conversation.conversation_id] || {
    name: conversation.customer_name,
    email: 'info@example.com',
    phone: 'N/A',
    address: 'N/A',
    symptoms: 'N/A',
    priority: 'N/A',
  }

  setSelectedPatient(details)
  }

  if (loading) return <p>Loading...</p>

  return (
    <div className="conversations-page">
      <h1>Conversations</h1>

      <PatientDetails patient={selectedPatient} />
      <ul className="conversations-list">
        {conversations.map((conv) => (
          <li
            key={conv.conversation_id}
            className="conversation-card"
            onClick={() => {
              handleSelectConversation(conv)
              navigate(`/conversations/${conv.conversation_id}`)}}
          >
            <div className="conversation-field">
              <strong>Name:</strong> {conv.customer_name}
            </div>
            <div className="conversation-field">
              <strong>Started:</strong> {new Date(conv.start_datetime).toLocaleDateString()}, {new Date(conv.start_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="conversation-field">
              <strong>Last Message:</strong> {new Date(conv.last_message_datetime).toLocaleDateString()}, {new Date(conv.last_message_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="conversation-field">
              <strong>Follow-up:</strong> {conv.follow_up_message_sent ? 'Yes' : 'No'}
            </div>
            <div className="conversation-field">
              <span className={`status-badge ${conv.status}`}>
                {conv.status}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Conversations