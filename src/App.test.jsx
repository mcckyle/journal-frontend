//Filename: App.test.jsx
//Author: Kyle McColgan
//Date: 29 November 2026
//Description: This file contains unit tests for the Gratitude Journal React project.

import { render, screen } from '@testing-library/react';
import App from './App';

test('renders learn react link', () => {
  render(<App />);
  const linkElement = screen.getByText(/learn react/i);
  expect(linkElement).toBeInTheDocument();
});
