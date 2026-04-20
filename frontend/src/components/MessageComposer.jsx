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
      {/* Role Selector Dropdown */}
      <select 
      value={senderRole} 
      class = "role-selector"
      onChange={(e) => setSenderRole(e.target.value)} 
      disabled={sending}
      >
        <option value="staff">Staff</option>
        <option value="customer">Customer</option>
        <option value="ai">AI</option>
      </select>

      <button type="button" onClick={onSend} disabled={sending || !draft.trim()}>
        {sending ? 'Sending…' : 'Send'}
      </button>
    </div>
  )
}