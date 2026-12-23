import React, { useEffect, useId, useRef } from 'react';
import { Button } from './Button';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function Modal({
  isOpen,
  title,
  onClose,
  children,
  footer,
  disableClose = false,
}) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const previousActiveElementRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const disableCloseRef = useRef(disableClose);

  useEffect(() => {
    onCloseRef.current = onClose;
    disableCloseRef.current = disableClose;
  }, [disableClose, onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousActiveElementRef.current = document.activeElement;
    const dialog = dialogRef.current;
    const focusables = () => Array.from(dialog?.querySelectorAll(FOCUSABLE_SELECTOR) || []);
    const initialTarget = closeButtonRef.current || focusables()[0] || dialog;
    initialTarget?.focus();

    const keepFocusInDialog = () => {
      if (!dialog?.contains(document.activeElement)) {
        (closeButtonRef.current || focusables()[0] || dialog)?.focus();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!disableCloseRef.current) onCloseRef.current?.();
        return;
      }
      if (event.key !== 'Tab') return;

      const elements = focusables();
      if (elements.length === 0) {
        event.preventDefault();
        dialog?.focus();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('focusin', keepFocusInDialog);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('focusin', keepFocusInDialog);
      const previous = previousActiveElementRef.current;
      if (previous?.isConnected && typeof previous.focus === 'function') previous.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="ui-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      ref={dialogRef}
      tabIndex="-1"
    >
      <div className="ui-modal">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 'var(--space-4)',
          }}
        >
          <h2 id={titleId} style={{ margin: 0, fontSize: 'var(--text-lg)' }}>{title}</h2>
          <Button
            ref={closeButtonRef}
            variant="secondary"
            size="sm"
            onClick={onClose}
            aria-label="Close modal"
            disabled={disableClose}
          >
            Close
          </Button>
        </div>
        <div>{children}</div>
        {footer && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 'var(--space-2)',
              marginTop: 'var(--space-6)',
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
