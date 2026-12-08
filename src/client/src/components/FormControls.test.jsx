import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Input } from './Input.jsx';
import { Select } from './Select.jsx';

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
});
