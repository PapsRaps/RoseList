import Button from '../common/Button';
import Icon from '../common/Icon';
import './NoLists.css';

const STARTER_CARDS = [
  {
    type: 'TODO',
    icon: 'check_box',
    title: 'To-do List',
    description: 'Track tasks with due dates, priorities, and sorting.',
  },
  {
    type: 'GENERAL',
    icon: 'format_list_bulleted',
    title: 'General List',
    description: 'Organize notes, reading queues, and drag-and-drop order.',
  },
  {
    type: 'CHECK',
    icon: 'checklist',
    title: 'Check List',
    description: 'Quick checkable items with an automatic progress bar.',
  },
];

export default function NoList({ onCreateList = () => {} }) {
  return (
    <div className="rl-no-list">
      <div className="rl-no-list__hero">
        <div className="rl-no-list__logo-box">
          <Icon name="roselist-logo" size={32} className="rl-no-list__logo" />
        </div>

        <div className="rl-no-list__copy">
          <h1 className="rl-no-list__title">Welcome to RoseList</h1>
          <p className="rl-no-list__subtitle">
            You don’t have any lists yet. Pick a list type below to create your first workspace.
          </p>
        </div>
      </div>

      <div className="rl-no-list__divider" aria-hidden="true">
        <span className="rl-no-list__divider-line" />
        <Icon name="custom-rosette" size={14} className="rl-no-list__rosette" />
        <span className="rl-no-list__divider-line" />
      </div>

      <div className="rl-no-list__grid">
        {STARTER_CARDS.map((card) => (
          <button
            key={card.type}
            type="button"
            className="rl-no-list__card"
            onClick={() => onCreateList(card.type)}
          >
            <div className="rl-no-list__card-icon">
              <Icon name={card.icon} size={20} />
            </div>
            <div className="rl-no-list__card-copy">
              <span className="rl-no-list__card-title">{card.title}</span>
              <span className="rl-no-list__card-desc">{card.description}</span>
            </div>
          </button>
        ))}
      </div>

      <Button
        variant="primary"
        icon="add"
        iconSize={18}
        label="Create your first list"
        onClick={() => onCreateList('TODO')}
      />
    </div>
  );
}