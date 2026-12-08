import './ListProgress.css';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function OdometerNumber({ value }) {
  return (
    <span className="rl-odo-wrap">
      {String(value)
        .split('')
        .map((char, idx) => (
          <span
            key={idx}
            className="rl-odo-col"
            style={{ transform: `translateY(-${Number(char) * 100}%)` }}
          >
            {DIGITS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </span>
        ))}
    </span>
  );
}

export default function ListProgress({
  listItems = [],
  listType = 'check',
  emptyText = 'No items yet',
}) {
  const totalCount = listItems.length;

  if (totalCount === 0) {
    return <p className="rl-list-progress__empty">{emptyText}</p>;
  }

  const checkedCount = listItems.filter((item) =>
    Boolean(item.checked ?? item.completed)
  ).length;
  const progressPercent = Math.round((checkedCount / totalCount) * 100);

  if (listType === 'general') {
    return (
      <div className="rl-list-progress">
        <span className="rl-list-progress__label">
          <OdometerNumber value={totalCount} />
          <span>{totalCount === 1 ? ' item' : ' items'}</span>
        </span>
      </div>
    );
  }

  if (listType === 'todo') {
    return (
      <div className="rl-list-progress">
        <span className="rl-list-progress__label">
          <OdometerNumber value={checkedCount} />
          <span> of </span>
          <OdometerNumber value={totalCount} />
          <span> completed</span>
        </span>
      </div>
    );
  }

  return (
    <div className="rl-list-progress">
      <div className="rl-list-progress__meta">
        <span className="rl-list-progress__label">
          <OdometerNumber value={checkedCount} />
          <span> of </span>
          <OdometerNumber value={totalCount} />
          <span> checked</span>
        </span>
        <span className="rl-list-progress__percent">
          <OdometerNumber value={progressPercent} />
          <span>%</span>
        </span>
      </div>

      <div
        className="rl-list-progress__track"
        role="progressbar"
        aria-label="Checklist completion"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPercent}
      >
        <div
          className="rl-list-progress__fill"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}