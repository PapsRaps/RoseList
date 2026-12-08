import './LoadingPage.css';

export default function LoadingPage({ message = 'Loading…' }) {
  return (
    <main className="rl-loading-page">
      <section
        className="rl-loading-page__content"
        role="status"
        aria-live="polite"
        aria-label={message}
      >
        <div className="rl-loading-page__medallion">
          <svg
            className="rl-loading-page__orbit-svg"
            viewBox="0 0 80 80"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="40"
              cy="40"
              r="36"
              className="rl-loading-page__orbit-track"
              strokeWidth="1.5"
            />
            <circle
              cx="40"
              cy="40"
              r="36"
              className="rl-loading-page__orbit-arc"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="56 170"
            />
          </svg>

          <div className="rl-loading-page__badge">
            <img
                src="/logo.svg"
                alt="RoseList"
                className="rl-loading-page__logo"
            />
          </div>
        </div>

        <div className="rl-loading-page__text">
          <h1 className="rl-loading-page__title">RoseList</h1>
          <p className="rl-loading-page__message">{message}</p>
        </div>

        <div className="rl-loading-page__track" aria-hidden="true">
          <div className="rl-loading-page__bar" />
        </div>
      </section>
    </main>
  );
}