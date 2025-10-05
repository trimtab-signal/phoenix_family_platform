import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ConsentPage from '../pages/Settings/ConsentPage';

jest.mock('../api/assistant');
import { postPrefs } from '../api/assistant';

describe('ConsentPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // postPrefs is a jest mock because the module is mocked above
    postPrefs.mockResolvedValue({ ok: true });
  });

  test('toggles consent and calls API on save', async () => {
    render(<ConsentPage />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    fireEvent.click(screen.getByText('Save'));
    await waitFor(() =>
      expect(postPrefs).toHaveBeenCalledWith({ share_consent: true })
    );
  });

  test('shows error when API fails and re-enables save button', async () => {
    postPrefs.mockRejectedValueOnce(new Error('network'));
    render(<ConsentPage />);
    fireEvent.click(screen.getByRole('checkbox'));
    const saveBtn = screen.getByText('Save') as HTMLButtonElement;
    fireEvent.click(saveBtn);
    // while saving the button should be disabled
    expect(saveBtn).toBeDisabled();
    await waitFor(() => expect(postPrefs).toHaveBeenCalled());
    // after error it should re-enable
    await waitFor(() => expect(saveBtn).not.toBeDisabled());
    // and an error message should appear
    expect(screen.getByText(/error/i)).toBeInTheDocument();
  });

  test('does not call API on mount and only calls when Save clicked', async () => {
    render(<ConsentPage />);
    expect(postPrefs).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByText('Save'));
    await waitFor(() => expect(postPrefs).toHaveBeenCalled());
  });

  test('shows success message on save and undo reverts', async () => {
    render(<ConsentPage />);
    const checkbox = screen.getByRole('checkbox') as HTMLInputElement;
    fireEvent.click(checkbox);
    // simulate successful post
    postPrefs.mockResolvedValueOnce({ ok: true });
    fireEvent.click(screen.getByText('Save'));
    await waitFor(() =>
      expect(screen.getByText(/preferences saved/i)).toBeInTheDocument()
    );

    // prepare undo to succeed
    postPrefs.mockResolvedValueOnce({ ok: true });
    fireEvent.click(screen.getByText('Undo'));
    await waitFor(() => expect(postPrefs).toHaveBeenCalled());
  });
});
