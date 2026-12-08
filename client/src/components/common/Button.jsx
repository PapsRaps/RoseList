import Icon from './Icon';
import './Button.css';

export default function Button({
  variant = 'primary',
  label = '',
  onClick = () => {},
  icon = null,
  iconSize = 18,
  type = 'button',
  disabled = false,
  className = '',
  children,
  ...props
}) {
  const variantClass =
    variant === 'secondary' ? 'rl-btn--secondary' : 'rl-btn--primary';

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`rl-btn ${variantClass} ${className}`.trim()}
      {...props}
    >
      {icon && <Icon name={icon} size={iconSize} />}
      <span>{label || children}</span>
    </button>
  );
}