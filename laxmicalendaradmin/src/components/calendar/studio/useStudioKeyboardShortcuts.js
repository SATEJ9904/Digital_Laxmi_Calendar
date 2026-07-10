import { useEffect } from 'react';

// Attached once at the studio page level rather than per-component. Skips firing
// while a text field/search box has focus so typing "s" for search doesn't Save.
export default function useStudioKeyboardShortcuts({ onUndo, onRedo, onDelete, onEscape, onSave, onSetTool }) {
  useEffect(() => {
    // BUTTON is excluded too: a focused button already handles Enter/Space natively
    // (e.g. the confirm dialog's autoFocus Save button), so letting the global
    // shortcut fire as well would double-invoke the same action.
    function isTypingTarget(target) {
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || target.isContentEditable;
    }

    function handleKeyDown(e) {
      if (isTypingTarget(e.target)) return;

      const isUndo = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey;
      const isRedo =
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z');

      if (isUndo) {
        e.preventDefault();
        onUndo?.();
      } else if (isRedo) {
        e.preventDefault();
        onRedo?.();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        onDelete?.();
      } else if (e.key === 'Escape') {
        onEscape?.();
      } else if (e.key === 'Enter') {
        onSave?.();
      } else if (e.key === 'v' || e.key === 'V') {
        onSetTool?.('select');
      } else if (e.key === 'h' || e.key === 'H') {
        onSetTool?.('pan');
      } else if (e.code === 'Space') {
        // Held Spacebar temporarily switches to the pan tool (key-repeat re-fires
        // this harmlessly - setting the same tool value again is a no-op).
        e.preventDefault();
        onSetTool?.('pan');
      }
    }

    function handleKeyUp(e) {
      if (e.code === 'Space') {
        onSetTool?.('select');
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onUndo, onRedo, onDelete, onEscape, onSave, onSetTool]);
}
