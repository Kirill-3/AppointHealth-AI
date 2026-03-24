export default function MessageComposer({
  draft,
  setDraft,
  sending,
  onSend,
  onKeyDown,
}) {
  return (
    <div className="message-composer">
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Type a message…"
        rows={3}
        disabled={sending}
      />
      <button type="button" onClick={onSend} disabled={sending || !draft.trim()}>
        {sending ? 'Sending…' : 'Send'}
      </button>
    </div>
  )
}