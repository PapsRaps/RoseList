import GuestLayout from '../layouts/GuestLayout';
import GuestListContent from '../components/guestList/GuestListContent';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import './GuestPage.css';

export default function GuestPage({ onOpenLogin, onOpenSignup }) {
  const headerContent = (
    <>
      <div className="rl-header-brand">
        <span className="rl-brand-title">RoseList</span>
      </div>

      <nav className="rl-header-actions" aria-label="Account access">
        <Button
          variant="secondary"
          label="Log in"
          onClick={onOpenLogin}
        />
        <Button
          variant="primary"
          label="Sign up for free"
          onClick={onOpenSignup}
        />
      </nav>
    </>
  );

  return (
    <GuestLayout header={headerContent}>
      <GuestListContent />

      <aside className="rl-promo-card" aria-label="About RoseList">
        <div className="rl-promo-card__content">
          <h2 className="rl-section-heading">
            Organize your list.
          </h2>
          <p className="rl-promo-card__body">
            Create a free account anytime to organize separate To-do, General, and Check lists with due dates, priorities, and cloud sync.
          </p>
          <div className="rl-promo-card__actions">
            <Button
              variant="primary"
              label="Create a free account"
              onClick={onOpenSignup}
            />
            <button
              type="button"
              className="rl-promo-card__login"
              onClick={onOpenLogin}
            >
              Log in
            </button>
          </div>
        </div>

        <div className="rl-promo-preview" aria-hidden="true">
          <div className="rl-promo-preview__header">
            <span>My Lists</span>
          </div>

          <div className="rl-promo-preview__row rl-promo-preview__row--active">
            <div className="rl-promo-preview__label">
              <Icon
                name="check_box"
                size={15}
                className="rl-promo-preview__icon rl-promo-preview__icon--primary"
              />
              <span className="rl-promo-preview__name rl-promo-preview__name--active">
                To-do List
              </span>
            </div>
            <span className="rl-promo-preview__badge">Due Today</span>
          </div>

          <div className="rl-promo-preview__row">
            <div className="rl-promo-preview__label">
              <Icon
                name="format_list_bulleted"
                size={15}
                className="rl-promo-preview__icon"
              />
              <span className="rl-promo-preview__name">General List</span>
            </div>
            <span className="rl-promo-preview__meta">Notes</span>
          </div>

          <div className="rl-promo-preview__row">
            <div className="rl-promo-preview__label">
              <Icon
                name="checklist"
                size={15}
                className="rl-promo-preview__icon"
              />
              <span className="rl-promo-preview__name">Check List</span>
            </div>
            <span className="rl-promo-preview__meta">3/5</span>
          </div>
        </div>
      </aside>
    </GuestLayout>
  );
}