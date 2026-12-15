import React, { useId } from 'react';
import { Button } from '../Button';

export function EmptyState({
  title = 'No records found',
  description = 'There are currently no items to display.',
  actionLabel,
  onAction,
  className = '',
}) {
  const titleId = useId();

  return (
    <section className={`ui-empty-state ${className}`.trim()} aria-labelledby={titleId}>
      <h3 id={titleId} className="ui-empty-state-title">
        {title}
      </h3>
      <p className="ui-empty-state-description">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </section>
  );
}
