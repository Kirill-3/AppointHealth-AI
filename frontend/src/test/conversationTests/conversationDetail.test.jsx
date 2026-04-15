import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import ConversationDetail from '../../pages/conversations/ConversationDetail'; 
import * as api from '../../api/conversationDetailApi';
import userEvent from '@testing-library/user-event';

window.HTMLElement.prototype.scrollIntoView = vi.fn();

// Mock API and AuthContext
vi.mock('../../api/conversationDetailApi');
vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(), 
}));

describe('ConversationDetail Sender Integration', () => {
  const mockLogout = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock Auth return after login
    useAuth.mockReturnValue({
      logout: mockLogout,
      user: { name: 'Test Staff', staffId: 1 },
      loading: false
    });

    // Mock API responses
    api.fetchConversationDetail.mockResolvedValue({
      conversation: { 
        conversation_id: '123', 
        customer_name: 'John Doe', 
        status: 'active',
        start_datetime: new Date().toISOString() 
      },
      messages: [],
      events: []
    });

    // Send message with ID and role
    api.sendConversationMessage.mockResolvedValue({
      conversation: { status: 'active' },
      message: { id: 'm1', text: 'Hello', sender: 'customer' },
      event: { id: 1, type: 'message' }
    });
  });

  test('sends message with "customer" role after toggling', async () => {
    render(
      <MemoryRouter initialEntries={['/conversations/1']}>
        <Routes>
          <Route path="/conversations/:conversationId" element={<ConversationDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument());

    // Find toggle and textarea
    const textarea = screen.getByPlaceholderText(/Type a message as staff.../i);
    fireEvent.change(textarea, { target: { value: 'Switching to customer role' } });

    // Toggle user (to customer)
    const toggleBtn = screen.getByText(/Change to Customer/i);
    fireEvent.click(toggleBtn);

    // Check UI update
    expect(screen.getByPlaceholderText(/Type a message as customer.../i)).toBeInTheDocument();

    // Click Send
    const sendBtn = screen.getByRole('button', { name: /Send/i });
    fireEvent.click(sendBtn);

    // Check API called with correct role
    await waitFor(() => {
      expect(api.sendConversationMessage).toHaveBeenCalledWith(
        '1', // conversationId
        expect.objectContaining({
          message_text: 'Switching to customer role',
          sender: 'customer'
        })
      );
    });
  });
});

describe('ConversationDetail AI Polling', () => {
const mockLogout = vi.fn();

beforeEach(() => {
  useAuth.mockReturnValue({
    logout: mockLogout,
    user: { name: 'Test Staff', staffId: 1 },
    loading: false
  });

  vi.useFakeTimers({shouldAdvanceTime: true });
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

it('polls for AI response after customer sends message', async () => {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

  // Create conversation with AI enabled
  api.fetchConversationDetail.mockResolvedValueOnce({
    conversation: { status: 'active', ai_enabled: true },
    messages: [{ message_text: 'Can I book an appointment', sender: 'customer' }]
  });

  render(
    <MemoryRouter initialEntries={['/conversations/1']}>
      <Routes>
        <Route path="/conversations/:conversationId" element={<ConversationDetail />} />
      </Routes>
    </MemoryRouter>
  );
  
  await waitFor(() => expect(screen.getByText('Can I book an appointment')).toBeInTheDocument());

  // Switch to customer
  const toggleBtn = screen.getByText(/Change to Customer/i);
  fireEvent.click(toggleBtn);

  // Send message
  const input = screen.getByPlaceholderText(/Type a message as customer.../i);
  await user.type(input, 'New query{enter}');

  // Check for API call
  await waitFor(() => expect(api.sendConversationMessage).toHaveBeenCalled());

  // AI Response
  api.fetchConversationDetail.mockResolvedValueOnce({
    conversation: { status: 'active', ai_enabled: true },
    messages: [
      { message_text: 'Can I book an appointment', sender: 'customer' },
      { message_text: 'New query', sender: 'customer' },
      { message_text: 'Yes, when would you like to book it?', sender: 'ai' }
    ]
  });

    // Skip 3 seconds (1 poll)
    vi.advanceTimersByTime(3000);

    // Check polling occured
    await waitFor(() => expect(api.fetchConversationDetail).toHaveBeenCalledTimes(3));
  });
});