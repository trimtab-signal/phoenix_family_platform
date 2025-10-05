import React from 'react';
import { render, screen } from '@testing-library/react';
import AssistantWidget from '../AssistantWidget';

describe('AssistantWidget', () => {
  beforeEach(() => {
    try {
      window.localStorage.removeItem('SHOW_ASSISTANT');
    } catch (e) {}
  });

  it('does not render by default in production-like env', () => {
    const env = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    render(<AssistantWidget />);
    expect(screen.queryByTestId('assistant-toggle')).toBeNull();
    process.env.NODE_ENV = env;
  });

  it('renders when SHOW_ASSISTANT is set in localStorage', () => {
    try {
      window.localStorage.setItem('SHOW_ASSISTANT', '1');
    } catch (e) {}
    render(<AssistantWidget />);
    expect(screen.getByTestId('assistant-toggle')).toBeInTheDocument();
  });
});
