import React, { useRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Modal } from './Modal.jsx';

function Harness({ onClose = vi.fn(), disableClose = false }) {
  const triggerRef = useRef(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button ref={triggerRef} type="button" onClick={() => setOpen(true)}>Open modal</button>
      <Modal
        isOpen={open}
        onClose={() => { onClose(); setOpen(false); }}
        disableClose={disableClose}
        title="Accessible modal"
      >
        <button type="button">First action</button>
        <button type="button">Last action</button>
      </Modal>
    </>
  );
}

describe('Modal accessibility', () => {
  it('labels the dialog, focuses close, closes on Escape, and restores trigger focus', () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);

    const trigger = screen.getByRole('button', { name: 'Open modal' });
    trigger.focus();
    fireEvent.click(trigger);

    expect(screen.getByRole('dialog', { name: 'Accessible modal' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close modal' })).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('keeps Tab focus inside the dialog', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Open modal' }));

    const lastAction = screen.getByRole('button', { name: 'Last action' });
    lastAction.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(screen.getByRole('button', { name: 'Close modal' })).toHaveFocus();

    const close = screen.getByRole('button', { name: 'Close modal' });
    close.focus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(lastAction).toHaveFocus();
  });

  it('returns focus to the dialog if it is moved to the page background', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Open modal' }));

    const background = screen.getByRole('button', { name: 'Open modal' });
    background.focus();

    expect(screen.getByRole('button', { name: 'Close modal' })).toHaveFocus();
  });

  it('does not close while disabled', () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} disableClose />);
    fireEvent.click(screen.getByRole('button', { name: 'Open modal' }));

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close modal' })).toBeDisabled();
  });
});
