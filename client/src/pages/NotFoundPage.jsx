import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import './NotFoundPage.css';

export default function NotFoundPage() {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate('/');
  };

  return (
    <div className="rl-not-found">
      <header className="rl-not-found__header">
        <span className="rl-not-found__brand">RoseList</span>
      </header>

      <main className="rl-not-found__main">
        <section
          className="rl-not-found__card"
          aria-labelledby="not-found-heading"
        >
          <div className="rl-not-found__icon-box" aria-hidden="true">
            <Icon name="link_off" size={24} />
          </div>

          <span className="rl-not-found__badge">404 · NOT FOUND</span>

          <div className="rl-not-found__copy">
            <h1 id="not-found-heading" className="rl-not-found__title">
              Page not found
            </h1>
            <p className="rl-not-found__description">
              The page or list you’re looking for doesn’t exist, was deleted, or
              you don’t have access to it.
            </p>
          </div>

          <div className="rl-not-found__actions">
            <Button
              type="button"
              variant="primary"
              label="Back to RoseList"
              onClick={handleGoBack}
            />
          </div>
        </section>
      </main>
    </div>
  );
}