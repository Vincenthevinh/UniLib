import React from 'react';
import { EmptyState, ErrorBanner } from '../../components';
import {
  SkeletonCard,
  SkeletonDetail,
  SkeletonStat,
  SkeletonTable,
  SkeletonText,
} from '../../components/skeleton';

export default function States() {
  return (
    <main className="state-gallery">
      <header className="state-gallery-heading">
        <p className="state-gallery-eyebrow">Development only</p>
        <h1>Loading and UI states</h1>
        <p>Shared skeleton, empty and error patterns for frontend consumers.</p>
      </header>

      <section className="state-gallery-section" aria-labelledby="skeletons-heading">
        <h2 id="skeletons-heading">Skeletons</h2>
        <div className="state-gallery-grid">
          <article className="state-gallery-item">
            <h3>SkeletonText</h3>
            <SkeletonText />
          </article>
          <article className="state-gallery-item">
            <h3>SkeletonCard</h3>
            <SkeletonCard />
          </article>
          <article className="state-gallery-item">
            <h3>SkeletonTable</h3>
            <SkeletonTable rows={3} cols={4} />
          </article>
          <article className="state-gallery-item">
            <h3>SkeletonDetail</h3>
            <SkeletonDetail />
          </article>
          <article className="state-gallery-item">
            <h3>SkeletonStat</h3>
            <SkeletonStat />
          </article>
        </div>
      </section>

      <section className="state-gallery-section" aria-labelledby="feedback-heading">
        <h2 id="feedback-heading">Feedback states</h2>
        <div className="state-gallery-feedback">
          <EmptyState
            title="No books found"
            description="Try changing your search or filters."
            actionLabel="Browse catalog"
            onAction={() => window.history.back()}
          />
          <ErrorBanner
            title="Catalog unavailable"
            message="We could not load the catalog. Check your connection and try again."
            onRetry={() => {}}
          />
        </div>
      </section>
    </main>
  );
}
