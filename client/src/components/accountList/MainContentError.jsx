import Button from '../common/Button';
import Icon from '../common/Icon';
import './MainContentError.css';

export default function MainContentError({
  title = 'Unable to load your list',
  message = 'We couldn’t load your lists right now. Check your internet connection and try again.',
  errorCode = null,
  retryLabel = 'Try again',
  onRetry = () => {},
}) {
  return (
    <div className="rl-main-error-wrap">
      <section className="rl-main-error" aria-label="Error state">
        <div className="rl-main-error__icon-box">
          <Icon name="error" size={24} />
        </div>

        <div className="rl-main-error__copy">
          <h1 className="rl-main-error__title">{title}</h1>
          <p className="rl-main-error__body">{message}</p>
        </div>

        {errorCode && (
          <div className="rl-main-error__code-pill">
            <span className="rl-main-error__code">{errorCode}</span>
          </div>
        )}

        <div className="rl-main-error__actions">
          <Button
            variant="primary"
            icon="refresh"
            iconSize={18}
            label={retryLabel}
            onClick={onRetry}
          />
        </div>
      </section>
    </div>
  );
}