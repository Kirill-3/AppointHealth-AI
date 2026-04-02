import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import ConversationDetail from '../../pages/conversations/ConversationDetail'; 
import * as api from '../../api/conversationDetailApi';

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
      event: { id: 'e1', type: 'message' }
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
    const textarea = screen.getByPlaceholderText(/Type a message as staff/i);
    fireEvent.change(textarea, { target: { value: 'Switching to customer role' } });

    // Toggle user (to customer)
    const toggleBtn = screen.getByText(/Change to Customer/i);
    fireEvent.click(toggleBtn);

    // Check UI update
    expect(screen.getByPlaceholderText(/Type a message as customer/i)).toBeInTheDocument();

    // Click Send
    const sendBtn = screen.getByRole('button', { name: /Send/i });
    fireEvent.click(sendBtn);

    // Check API called with correct role
    await waitFor(() => {
      expect(api.sendConversationMessage).toHaveBeenCalledWith(
        '1', // conversationId
        expect.objectContaining({
          message_text: 'Switching to customer role',
          sender: 'customer' // Ensure sender is customer
        })
      );
    });
  });
});