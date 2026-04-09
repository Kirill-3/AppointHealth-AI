import { render, screen, fireEvent } from '@testing-library/react';
import { describe, test, expect, vi } from 'vitest';
import MessageComposer from '../../components/MessageComposer';

describe('MessageComposer Sender Toggle', () => {
  const mockSetSenderRole = vi.fn();
  
  // Create props
  const defaultProps = {
    draft: '',
    setDraft: vi.fn(),
    sending: false,
    onSend: vi.fn(),
    onKeyDown: vi.fn(),
    senderRole: 'staff',
    setSenderRole: mockSetSenderRole,
  };

  // Test defaults is staff and toggles to customer
  test('Message Composer defaults to staff and toggles to customer', () => {
    render(<MessageComposer {...defaultProps} />);

    const toggleBtn = screen.getByText(/Change to Customer/i);
    fireEvent.click(toggleBtn);

    expect(mockSetSenderRole).toHaveBeenCalledWith('customer'); // Ensure toggle sets to customer
  });
});