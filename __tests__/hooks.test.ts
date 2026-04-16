/**
 * Tests for React hooks
 */

import { renderHook, act } from '@testing-library/react';
import { useReducedMotion } from '../hooks/useReducedMotion';

describe('useReducedMotion hook', () => {
  let matchMediaMock: jest.Mock;

  beforeEach(() => {
    // Mock window.matchMedia
    matchMediaMock = jest.fn();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: matchMediaMock,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('returns false when prefers-reduced-motion is not set', () => {
    matchMediaMock.mockReturnValue({
      matches: false,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    });

    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
  });

  test('returns true when prefers-reduced-motion is set', () => {
    matchMediaMock.mockReturnValue({
      matches: true,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    });

    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(true);
  });

  test('sets up event listener for media query changes', () => {
    const addEventListenerMock = jest.fn();
    const removeEventListenerMock = jest.fn();

    matchMediaMock.mockReturnValue({
      matches: false,
      addEventListener: addEventListenerMock,
      removeEventListener: removeEventListenerMock,
    });

    const { unmount } = renderHook(() => useReducedMotion());

    expect(addEventListenerMock).toHaveBeenCalledWith('change', expect.any(Function));

    unmount();

    expect(removeEventListenerMock).toHaveBeenCalledWith('change', expect.any(Function));
  });

  test('falls back to addListener for older browsers', () => {
    const addListenerMock = jest.fn();
    const removeListenerMock = jest.fn();

    matchMediaMock.mockReturnValue({
      matches: false,
      addEventListener: undefined, // Simulate older browser
      addListener: addListenerMock,
      removeListener: removeListenerMock,
    });

    const { unmount } = renderHook(() => useReducedMotion());

    expect(addListenerMock).toHaveBeenCalledWith(expect.any(Function));

    unmount();

    expect(removeListenerMock).toHaveBeenCalledWith(expect.any(Function));
  });
});
