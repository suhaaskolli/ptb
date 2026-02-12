import { act } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

test('renders the top prompt', () => {
  render(<App />);
  expect(screen.getByText(/press the buttons/i)).toBeInTheDocument();
});

test('assigns Goblinstein to first hovered, Graveyard to second hovered', () => {
  render(<App />);
  const buttonA = screen.getByLabelText('valentine-button-a');
  const buttonB = screen.getByLabelText('valentine-button-b');

  fireEvent.mouseEnter(buttonB);
  expect(buttonB).toHaveTextContent(/goblinstein/i);

  fireEvent.mouseEnter(buttonA);
  expect(buttonA).toHaveTextContent(/graveyard/i);
});

test('pins only the Goblinstein (first-assigned) button on click', () => {
  render(<App />);
  const buttonA = screen.getByLabelText('valentine-button-a');
  const buttonB = screen.getByLabelText('valentine-button-b');

  // Make B the first hovered, so it becomes Goblinstein.
  fireEvent.mouseEnter(buttonB);
  fireEvent.click(buttonB);
  expect(buttonB.className).toMatch(/\bPinned\b/);

  // A becomes Graveyard; clicking it should NOT pin it.
  fireEvent.mouseEnter(buttonA);
  fireEvent.click(buttonA);

  expect(buttonA.className).not.toMatch(/\bPinned\b/);
});

test('Graveyard click does nothing until Goblinstein is pressed', () => {
  render(<App />);
  const buttonA = screen.getByLabelText('valentine-button-a');
  const buttonB = screen.getByLabelText('valentine-button-b');

  // Hover B first => B=Goblinstein, then hover A => A=Graveyard.
  fireEvent.mouseEnter(buttonB);
  fireEvent.mouseEnter(buttonA);
  expect(buttonA).toHaveAttribute('aria-disabled', 'true');

  // After pressing Goblinstein, Graveyard becomes enabled.
  fireEvent.click(buttonB);
  expect(buttonA).toHaveAttribute('aria-disabled', 'false');
});

test('locked Graveyard does not keep focus after click', () => {
  render(<App />);
  const buttonA = screen.getByLabelText('valentine-button-a');
  const buttonB = screen.getByLabelText('valentine-button-b');

  // Make A become Graveyard while Goblinstein isn't pressed yet.
  fireEvent.mouseEnter(buttonB); // B=Goblinstein (not pressed)
  fireEvent.mouseEnter(buttonA); // A=Graveyard (locked)
  expect(buttonA).toHaveAttribute('aria-disabled', 'true');

  fireEvent.click(buttonA);
  expect(document.activeElement).not.toBe(buttonA);
});

test('after Goblinstein then Graveyard, it cracks and transitions to the question', () => {
  jest.useFakeTimers();
  render(<App />);

  const buttonA = screen.getByLabelText('valentine-button-a');
  const buttonB = screen.getByLabelText('valentine-button-b');

  // Make B=Goblinstein, A=Graveyard
  fireEvent.mouseEnter(buttonB);
  fireEvent.mouseEnter(buttonA);

  // Press Goblinstein (pins)
  fireEvent.click(buttonB);
  expect(buttonB.className).toMatch(/\bPinned\b/);

  // Press Graveyard => transition starts
  fireEvent.click(buttonA);
  expect(document.querySelector('.CrackOverlay')).toBeTruthy();

  // After animation duration, we should see the new screen.
  act(() => {
    jest.advanceTimersByTime(3300);
  });
  expect(screen.getByAltText(/flowers/i)).toBeInTheDocument();
  jest.useRealTimers();
});
