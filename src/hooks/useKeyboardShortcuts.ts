import { useEffect, useRef, useCallback } from 'react';

interface KeyboardShortcutsOptions {
  onNext?: () => void;
  onFindStranger?: () => void;
  chatStatus: string;
}

const ESC_DOUBLE_TAP_WINDOW_MS = 500;

export function useKeyboardShortcuts({
  onNext,
  onFindStranger,
  chatStatus,
}: KeyboardShortcutsOptions) {
  const lastEscPressRef = useRef<number>(0);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const isInInput =
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLInputElement;

      // Alt+N → Skip/Next
      if (e.altKey && e.key === 'n' && chatStatus === 'MATCHED') {
        e.preventDefault();
        onNext?.();
        return;
      }

      // ESC twice → Skip (only when in MATCHED state)
      if (e.key === 'Escape' && chatStatus === 'MATCHED') {
        const now = Date.now();
        if (now - lastEscPressRef.current < ESC_DOUBLE_TAP_WINDOW_MS) {
          e.preventDefault();
          onNext?.();
          lastEscPressRef.current = 0;
        } else {
          lastEscPressRef.current = now;
        }
        return;
      }

      // Enter → Find Stranger (only when IDLE/PARTNER_LEFT, not in an input)
      if (
        e.key === 'Enter' &&
        !isInInput &&
        (chatStatus === 'IDLE' || chatStatus === 'PARTNER_LEFT')
      ) {
        e.preventDefault();
        onFindStranger?.();
      }
    },
    [chatStatus, onNext, onFindStranger],
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
