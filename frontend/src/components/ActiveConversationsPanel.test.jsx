import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ActiveConversationsPanel from './ActiveConversationsPanel'

function makeConv(id, name = 'Alice') {
  return {
    conversation_id: id,
    customer_name: name,
    last_message_datetime: '2026-04-01T10:00:00.000Z',
    start_datetime: '2026-04-01T09:00:00.000Z',
    status: 'active',
  }
}

describe('ActiveConversationsPanel', () => {
  test('shows showing X of Y', () => {
    render(
      <ActiveConversationsPanel
        totalCount={10}
        items={[makeConv(1), makeConv(2)]}
        starredSet={new Set()}
        onViewAll={() => {}}
        onOpenConversation={() => {}}
      />,
    )

    expect(screen.getByText(/Showing/i)).toHaveTextContent('Showing 2 of 10 active')
  })

  test('renders "+ N more" button when hiddenCount > 0', () => {
    render(
      <ActiveConversationsPanel
        totalCount={5}
        items={[makeConv(1), makeConv(2)]}
        starredSet={new Set()}
        onViewAll={() => {}}
        onOpenConversation={() => {}}
      />,
    )

    expect(screen.getByRole('button', { name: /View 3 more active conversations/i })).toBeInTheDocument()
  })

  test('clicking card opens conversation', async () => {
    const user = userEvent.setup()
    const onOpenConversation = vi.fn()

    render(
      <ActiveConversationsPanel
        totalCount={1}
        items={[makeConv(123)]}
        starredSet={new Set()}
        onViewAll={() => {}}
        onOpenConversation={onOpenConversation}
      />,
    )

    await user.click(screen.getByRole('button', { name: /Unnamed customer|Alice/i }))
    expect(onOpenConversation).toHaveBeenCalled()
  })

  test('clicking star does not open conversation, but toggles star', async () => {
    const user = userEvent.setup()
    const onOpenConversation = vi.fn()
    const onToggleStar = vi.fn()

    render(
      <ActiveConversationsPanel
        totalCount={1}
        items={[makeConv(1)]}
        starredSet={new Set()}
        onToggleStar={onToggleStar}
        onViewAll={() => {}}
        onOpenConversation={onOpenConversation}
      />,
    )

    await user.click(screen.getByRole('button', { name: /Flag conversation/i }))
    expect(onToggleStar).toHaveBeenCalledWith('1')
    expect(onOpenConversation).not.toHaveBeenCalled()
  })
})