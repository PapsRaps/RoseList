import Button from '../common/Button';
import Icon from '../common/Icon';
import './EmptyList.css';

export default function EmptyList({
  list,
  showHeader = true,
  onAddItem = () => {},
  onEditList = () => {},
}) {
  return (
    <div className="rl-empty-list">
      {showHeader && list && (
        <>
          <div className="rl-empty-list__header">
            <h1 className="rl-empty-list__title">{list.name}</h1>
            {list.description && (
              <p className="rl-empty-list__description">{list.description}</p>
            )}
            <div className="rl-empty-list__summary-wrap">
              <span className="rl-empty-list__summary">0 items</span>
            </div>
          </div>

          <div className="rl-empty-list__divider" aria-hidden="true">
            <span className="rl-empty-list__divider-line" />
            <Icon name="custom-rosette" size={14} className="rl-empty-list__rosette" />
            <span className="rl-empty-list__divider-line" />
          </div>
        </>
      )}

      <section className="rl-empty-list__card" aria-label="Empty list">
        <div className="rl-empty-list__ghosts" aria-hidden="true">
          <div className="rl-empty-list__ghost rl-empty-list__ghost--primary">
            <div className="rl-empty-list__ghost-left">
              <span className="rl-empty-list__ghost-box rl-empty-list__ghost-box--accent" />
              <div className="rl-empty-list__ghost-lines">
                <span className="rl-empty-list__ghost-line rl-empty-list__ghost-line--w75" />
                <span className="rl-empty-list__ghost-line rl-empty-list__ghost-line--sub" />
              </div>
            </div>
            <span className="rl-empty-list__ghost-dot" />
          </div>

          <div className="rl-empty-list__ghost rl-empty-list__ghost--mid">
            <span className="rl-empty-list__ghost-box" />
            <span className="rl-empty-list__ghost-line rl-empty-list__ghost-line--w66" />
          </div>

          <div className="rl-empty-list__ghost rl-empty-list__ghost--faint">
            <span className="rl-empty-list__ghost-box rl-empty-list__ghost-box--faint" />
            <span className="rl-empty-list__ghost-line rl-empty-list__ghost-line--w50" />
          </div>
        </div>

        <div className="rl-empty-list__copy">
          <h2 className="rl-empty-list__card-title">Nothing in this list yet</h2>
          <p className="rl-empty-list__card-body">
            Add your first item to get started—track tasks, jot down notes, or build a checklist.
          </p>
        </div>

        <div className="rl-empty-list__actions">
          <Button
            variant="primary"
            icon="add"
            iconSize={18}
            label="Add item"
            onClick={onAddItem}
          />
          <Button
            variant="secondary"
            label="Edit list details"
            onClick={() => onEditList(list)}
          />
        </div>
      </section>
    </div>
  );
}