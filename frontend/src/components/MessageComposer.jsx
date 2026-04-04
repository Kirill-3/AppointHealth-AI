import { useState } from 'react'

export default function MessageComposer({
  draft,
  setDraft,
  sending,
  onSend,
  onKeyDown,
  senderRole,
  setSenderRole,
}) {
  return (
    <div className="message-composer">
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={`Type a message as ${senderRole}...`}
        rows={3}
        disabled={sending}
      />
      <button type="button" onClick={() => setSenderRole(senderRole === 'staff' ? 'customer' : 'staff')}>
        Change to {senderRole === 'staff' ? 'Customer' : 'Staff'}
      </button>
      <button type="button" onClick={onSend} disabled={sending || !draft.trim()}>
        {sending ? 'Sending…' : 'Send'}
      </button>
    </div>
  )
}