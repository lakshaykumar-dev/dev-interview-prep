// Shows right away while a topic loads, so a tap always gives instant feedback.
export default function Loading() {
  return (
    <div className="topic-layout" aria-busy="true" aria-label="Loading topic">
      <div className="skeleton-nav only-desktop">
        {Array.from({ length: 10 }, (_, i) => <span key={i} className="skeleton" />)}
      </div>
      <div>
        <div className="skeleton-head">
          <span className="skeleton skeleton-mark" />
          <div>
            <span className="skeleton skeleton-title" />
            <span className="skeleton skeleton-line" />
          </div>
        </div>
        <span className="skeleton skeleton-bar" />
        <div className="skeleton-list">
          {Array.from({ length: 8 }, (_, i) => <span key={i} className="skeleton skeleton-row" />)}
        </div>
      </div>
    </div>
  );
}
