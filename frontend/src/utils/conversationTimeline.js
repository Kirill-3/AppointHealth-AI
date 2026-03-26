export function buildConversationTimeline(messages = [], events = []) {
  const msgItems = (messages || []).map((m) => ({
    kind: 'message',
    id: m.message_id,
    ts: m.message_timestamp,
    data: m,
  }))

  const eventItems = (events || []).map((ev) => ({
    kind: 'event',
    id: ev.event_id,
    ts: ev.event_timestamp,
    data: ev,
  }))

  return [...msgItems, ...eventItems].sort((a, b) => {
    const ta = new Date(a.ts).getTime()
    const tb = new Date(b.ts).getTime()
    if (ta !== tb) return ta - tb
    if (a.kind === b.kind) return 0
    return a.kind === 'message' ? -1 : 1
  })
}

export function eventText(ev) {
  if (!ev) return ''
  if (ev.event_type === 'opened') return 'Staff opened the conversation'
  if (ev.event_type === 'closed') return 'Staff closed the conversation'
  return ev.event_type || 'Event'
}

export function getLastMessageIso(conversation, messages = []) {
  return (
    conversation?.last_message_datetime ??
    (messages.length ? messages[messages.length - 1].message_timestamp : null)
  )
}