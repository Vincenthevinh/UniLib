import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Input } from './Input.jsx';
import { Select } from './Select.jsx';
import { Button } from './Button.jsx';

describe('form control accessibility', () => {
  it('connects explicit ids, labels, and validation descriptions', () => {
    render(
      <>
        <Input id="username" label="Username" value="" onChange={() => {}} error="Username is required" />
        <Select id="role" label="Role" value="" onChange={() => {}} options={[]} error="Role is required" />
      </>,
    );

    const username = screen.getByLabelText('Username');
    const role = screen.getByLabelText('Role');
    expect(username).toHaveAttribute('id', 'username');
    expect(username).toHaveAttribute('aria-describedby', 'username-error');
    expect(role).toHaveAttribute('id', 'role');
    expect(role).toHaveAttribute('aria-describedby', 'role-error');
    expect(screen.getByText('Username is required')).toHaveAttribute('id', 'username-error');
    expect(screen.getByText('Role is required')).toHaveAttribute('id', 'role-error');
  });

  it('preserves base styles when a caller adds a class', () => {
    render(
      <>
        <Input label="Title" className="custom-input" />
        <Select label="Type" className="custom-select" options={[]} />
        <Button className="custom-button">Save</Button>
      </>,
    );

    expect(screen.getByLabelText('Title')).toHaveClass('ui-control', 'custom-input');
    expect(screen.getByLabelText('Type')).toHaveClass('ui-control', 'custom-select');
    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass('ui-btn', 'ui-btn--primary', 'custom-button');
  });
});
