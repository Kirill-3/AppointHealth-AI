import { useState, useEffect, useMemo, useRef } from 'react'
import { useParams, Link, useSearchParams } from 'react-router'
import PatientDetails from '../../components/PatientDetails'
import { useAuth } from '../../context/AuthContext'
import '../../styles/ConversationDetail.css'

import {
  fetchConversationDetail,
  patchConversation,
  sendConversationMessage,
  patchPatientDetails,
} from '../../api/conversationDetailApi'
import {
  buildConversationTimeline,
  getLastMessageIso,
} from '../../utils/conversationTimeline'

import ConversationTimeline from '../../components/ConversationTimeline'
import MessageComposer from '../../components/MessageComposer'
import AiToggleButton from '../../components/AiToggleButton'

function ConversationDetail() {
  const { conversationId } = useParams()
  const { logout } = useAuth()

  const [conversation, setConversation] = useState(null)
  const [patient, setPatient] = useState(null)
  const [messages, setMessages] = useState([])
  const [events, setEvents] = useState([])
  const [savingPatient, setSavingPatient] = useState(false)
  const [searchParams] = useSearchParams()
  const clinicId = searchParams.get('clinic_id') || ''

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [waitingForAiResponse, setWaitingForAiResponse] = useState(false)

  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)

  const [senderRole, setSenderRole] = useState('staff')

  const messagesEndRef = useRef(null);

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      setLoading(true)
      setError(null)

      try {
        const data = await fetchConversationDetail(conversationId, clinicId)
        if (cancelled) return
        setConversation(data.conversation)
        setPatient(data.patient || null)
        setMessages(data.messages || [])
        setEvents(data.events || [])
      } catch (e) {
        if (cancelled) return
        if (e?.status === 401) {
          await logout()
          return
        }
        console.error('Error fetching conversation detail:', e)
        setError(e?.message || 'Unable to load this conversation.')
      } finally {
        if (!cancelled) setLoading(false)
        }
    })()
    
    return () => {
      cancelled = true
    }
  }, [conversationId, clinicId, logout])

  const timeline = useMemo(
    () => buildConversationTimeline(messages, events),
    [messages, events],
  )
  console.log('Sync Check - Messages:', messages.length, 'Timeline Items:', timeline.length);
  
  useEffect(() => {
    // Wait for a conversation AND check AI hasn't responded before polling
    if (!conversationId || !waitingForAiResponse) return;
      // Poll to check if a new AI message has arrived every 3 seconds
      const interval = setInterval(async () => {
        try {
          const data = await fetchConversationDetail(conversationId);
          const allMessages = data.messages || [];
          const latestMessage = allMessages[allMessages.length - 1];

          setMessages(data.messages || []);
          setConversation(data.conversation);
          setEvents(data.events || []);

          // Finish if last message is from AI
          if (latestMessage && latestMessage.sender === 'ai') {
            console.log("AI reply received. Powering down poll.");
            setWaitingForAiResponse(false); // Stops polling
          }

        } catch (e) {
          console.error('AI response retrieval failed:', e);
          setWaitingForAiResponse(false); // Stops polling on error
        }
      }, 3000); // Poll every 3 seconds

      // Clean up when leaving the page or switching conversations
      return () => clearInterval(interval);
    }, [conversationId, waitingForAiResponse]);

  // Auto scroll whenever new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [timeline]);


  const toggleConversationStatus = async () => {
    if (!conversation) return

    const currentStatus = conversation.status
    const nextStatus = currentStatus === 'active' ? 'closed' : 'active'
    const nextFollowUpSent = nextStatus === 'active'

    setUpdatingStatus(true)
    setError(null)

    try {
      const updated = await patchConversation(conversationId, {
        status: nextStatus,
        follow_up_message_sent: nextFollowUpSent,
      })

      if (updated?.conversation) setConversation(updated.conversation)
      if (updated?.event) setEvents((prev) => [...prev, updated.event])
    } catch (e) {
      if (e?.status === 401) {
        await logout()
        return
      }
      console.error('Error updating conversation:', e)
      setError(e?.message || 'Failed to update conversation')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const sendMessage = async () => {
    const text = draft.trim()
    if (!text) return

    setSending(true)
    setError(null)

    try {
      const data = await sendConversationMessage(conversationId, {
        message_text: text,
        sender: senderRole,
      })

      if (data?.conversation) setConversation(data.conversation)
      if (data?.event) setEvents((prev) => [...prev, data.event])
      if (data?.message) setMessages((prev) => [...prev, data.message])

      setDraft('')

      console.log('Message sent, checking if AI response is needed...', {
        ai_enabled: conversation?.ai_enabled,
        senderRole,
      })
      if (senderRole === 'customer') {
        console.log('AI is enabled and sender is customer, waiting for AI response...')
        setWaitingForAiResponse(true)
      }

    } catch (e) {
      if (e?.status === 401) {
        await logout()
        return
      }
      console.error('Error sending message:', e)
      setError(e?.message || 'Failed to send message')
    } finally {
      setSending(false)
    }
  }

  const onComposerKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (loading) return <p>Loading...</p>

  if (error) {
    return (
      <div className="conversation-detail-page">
        <Link to={`/conversations${clinicId ? `?clinic_id=${encodeURIComponent(clinicId)}` : ''}`} className="back-link">
          ← Back to Conversations
        </Link>
        <p className="error-text" role="alert">
          {error}
        </p>
      </div>
    )
  }

  const savePatientDetails = async (payload) => {
  setSavingPatient(true)
  setError(null)

  try {
    const data = await patchPatientDetails(conversationId, payload)
    if (data.patient) {
      setPatient(data.patient)
    }
  } catch (e) {
    if (e.status === 401) {
      await logout()
      return
    }
    console.error('Error updating patient details:', e)
    setError(e.message || 'Failed to update patient details')
  } finally {
    setSavingPatient(false)
  }
}

  if (!conversation) {
    return (
      <div className="conversation-detail-page">
        <Link to={`/conversations${clinicId ? `?clinic_id=${encodeURIComponent(clinicId)}` : ''}`} className="back-link">
          ← Back to Conversations
        </Link>
        <p className="error-text" role="alert">
          Conversation not found.
        </p>
      </div>
    )
  }

  const lastMessageIso = getLastMessageIso(conversation, messages)

  console.log('messages state:', messages)

  return (
    <div className="conversation-detail-page">
      <Link to={`/conversations${clinicId ? `?clinic_id=${encodeURIComponent(clinicId)}` : ''}`} className="back-link">
        ← Back to Conversations
      </Link>

      <div className="conversation-layout">
        <div className="conversation-main">
          <div className="conversation-header">
            <h1>{conversation.customer_name}</h1>

            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <AiToggleButton 
                      key={conversation.conversation_id}
                      conversationId={conversation.conversation_id} 
                      initialAiStatus={Boolean(conversation.ai_enabled)}
                      currentStatus={conversation.status}
              />
              <span className={`status-badge ${conversation.status}`}>
                {conversation.status}
              </span>

              <button
                type="button"
                onClick={toggleConversationStatus}
                disabled={updatingStatus}
              >
                {updatingStatus
                  ? 'Updating...'
                  : conversation.status === 'active'
                    ? 'Close conversation'
                    : 'Reopen conversation'}
              </button>
            </div>
          </div>

          <div className="conversation-meta">
            <span>
              <strong>Started:</strong>{' '}
              {new Date(conversation.start_datetime).toLocaleString()}
            </span>

            {lastMessageIso && (
              <span>
                <strong>Last message:</strong>{' '}
                {new Date(lastMessageIso).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
              </span>
            )}

            {conversation.end_datetime && (
              <span>
                <strong>Ended:</strong>{' '}
                {new Date(conversation.end_datetime).toLocaleString()}
              </span>
            )}

            <span>
              <strong>Follow-up sent:</strong>{' '}
              {conversation.follow_up_message_sent ? 'Yes' : 'No'}
            </span>
          </div>
          
          <div className="chat-panel">
            <div className="timeline-scroll-container">
              <ConversationTimeline timeline={timeline} />
              <div ref={messagesEndRef} />
            </div>

            <MessageComposer
              draft={draft}
              setDraft={setDraft}
              senderRole={senderRole}
              setSenderRole={setSenderRole}
              sending={sending}
                onSend={sendMessage}
                onKeyDown={onComposerKeyDown}
              />         
        </div>
      </div>

        <PatientDetails
          patient={patient}
          onSave={savePatientDetails}
          saving={savingPatient}
        />
      </div>
    </div>
  )
}

export default ConversationDetail