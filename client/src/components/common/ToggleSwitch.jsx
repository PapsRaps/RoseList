import './ToggleSwitch.css';

export default function ToggleSwitch({
  id,
  checked = false,
  onChange,
  ariaLabel,
  ariaLabelledBy,
  disabled = false,
  className = '',
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      disabled={disabled}
      className={`rl-switch ${checked ? 'is-checked' : ''} ${className}`.trim()}
      onClick={() => onChange?.(!checked)}
    >
      <span className="rl-switch__knob" aria-hidden="true" />
    </button>
  );
}