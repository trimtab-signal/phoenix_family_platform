import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AssistantWidget from '../components/AssistantWidget';

jest.mock('../api/assistant');
import { getRecent, seedDaily } from '../api/assistant';

describe('AssistantWidget', () => {
  beforeEach(() => {
    (getRecent as jest.Mock).mockResolvedValue([]);
    (seedDaily as jest.Mock).mockResolvedValue({ ok: true });
  });

  test('renders toggle button and opens panel showing no messages', async () => {
    render(<AssistantWidget />);
    const toggle = screen.getByText('💬');
    expect(toggle).toBeInTheDocument();
    fireEvent.click(toggle);
    await waitFor(() =>
      expect(screen.getByText('Assistant')).toBeInTheDocument()
    );
    expect(screen.getByText('No messages')).toBeInTheDocument();
  });

  test('seed button calls seedDaily and refreshes messages', async () => {
    (getRecent as jest.Mock)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ notes: 'Hello', created_at: 'now' }]);
    render(<AssistantWidget />);
    fireEvent.click(screen.getByText('💬'));
    await waitFor(() => screen.getByText('Seed'));
    fireEvent.click(screen.getByText('Seed'));
    await waitFor(() => expect(seedDaily).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByText('Hello')).toBeInTheDocument());
  });
});
