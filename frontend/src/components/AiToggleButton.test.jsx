import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, test, expect, vi } from 'vitest'; 
import AiToggleButton from '../components/AiToggleButton';
import { patchConversation } from '../api/conversationDetailApi';

vi.mock('../api/conversationDetailApi');

describe('AiToggleButton Component', () => {
  const mockProps = {
    conversationId: '42',
    initialAiStatus: true,
    currentStatus: 'active',
  };

  test('toggles state and calls API correctly', async () => {
    vi.mocked(patchConversation).mockResolvedValueOnce({ data: { ai_enabled: false } });

    render(<AiToggleButton {...mockProps} />);
    const button = screen.getByRole('button');

    fireEvent.click(button);
    expect(button).toHaveTextContent('AI DISABLED');

    // Check API call remains the same
    expect(patchConversation).toHaveBeenCalledWith('42', {
      ai_enabled: false,
      status: 'active',
    });
  });

  test('reverts state if API call failed', async () => {
    vi.mocked(patchConversation).mockRejectedValueOnce(new Error('Server Error'));
    
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<AiToggleButton {...mockProps} />);
    const button = screen.getByRole('button');

    fireEvent.click(button);
    
    await waitFor(() => {
      expect(button).toHaveTextContent('AI ENABLED');
    });

    consoleSpy.mockRestore();
  });
});