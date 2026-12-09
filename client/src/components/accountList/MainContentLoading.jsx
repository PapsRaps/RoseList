import './MainContentLoading.css';

const SKELETON_ROWS = [
  { id: 1, titleClass: 'rl-main-loading__bar--w75', descClass: 'rl-main-loading__bar--w50', metaClass: 'rl-main-loading__bar--w16', hasDesc: true },
  { id: 2, titleClass: 'rl-main-loading__bar--w66', descClass: 'rl-main-loading__bar--w40', metaClass: 'rl-main-loading__bar--w20', hasDesc: true },
  { id: 3, titleClass: 'rl-main-loading__bar--w80', descClass: 'rl-main-loading__bar--w60', metaClass: 'rl-main-loading__bar--w14', hasDesc: true },
  { id: 4, titleClass: 'rl-main-loading__bar--w50', descClass: '', metaClass: 'rl-main-loading__bar--w16', hasDesc: false },
];

export default function MainContentLoading({ label = 'Loading lists…' }) {
  return (
    <div className="rl-main-loading" role="status" aria-busy="true">
      <span className="rl-sr-only">{label}</span>

      <div className="rl-main-loading__stack">
        <div className="rl-main-loading__header">
          <div className="rl-main-loading__header-info">
            <div className="rl-main-loading__title-bar" />
            <div className="rl-main-loading__subtitle-bar" />
            <div className="rl-main-loading__badges">
              <div className="rl-main-loading__badge-bar rl-main-loading__badge-bar--sm" />
              <div className="rl-main-loading__badge-bar rl-main-loading__badge-bar--md" />
            </div>
          </div>

          <div className="rl-main-loading__header-actions">
            <div className="rl-main-loading__action-bar" />
            <div className="rl-main-loading__icon-bar" />
          </div>
        </div>

        <div className="rl-main-loading__toolbar">
          <div className="rl-main-loading__toolbar-group">
            <div className="rl-main-loading__tab-bar rl-main-loading__tab-bar--1" />
            <div className="rl-main-loading__tab-bar rl-main-loading__tab-bar--2" />
            <div className="rl-main-loading__tab-bar rl-main-loading__tab-bar--3" />
          </div>
          <div className="rl-main-loading__toolbar-group">
            <div className="rl-main-loading__sort-bar" />
          </div>
        </div>

        <div className="rl-main-loading__rows">
          {SKELETON_ROWS.map((row) => (
            <div key={row.id} className="rl-main-loading__row">
              <div className="rl-main-loading__row-left">
                <div className="rl-main-loading__checkbox" />
                <div className="rl-main-loading__row-text">
                  <div className={`rl-main-loading__row-title ${row.titleClass}`} />
                  {row.hasDesc && (
                    <div className={`rl-main-loading__row-desc ${row.descClass}`} />
                  )}
                </div>
              </div>

              <div className="rl-main-loading__row-right">
                <div className={`rl-main-loading__row-meta ${row.metaClass}`} />
                <div className="rl-main-loading__row-action" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}