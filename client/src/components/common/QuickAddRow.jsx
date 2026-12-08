import { useState } from 'react';
import Icon from './Icon';
import {
validateItemName,
createValidationError,
} from '../../utils/validation';
import './QuickAddRow.css';

export default function QuickAddRow({
onSubmit,
placeholder = 'Quick-add an item and press Enter…',
ariaLabel = 'Quick-add item',
disabled = false,
}) {
const [name, setName] = useState('');
const [error, setError] = useState(null);

const handleSubmit = (e) => {
    e.preventDefault();
    if (disabled) return;

    if (!name.trim()) return;

    const validationError = createValidationError(
    validateItemName(name),
    'name'
    );

    if (validationError) {
    setError(validationError);
    return;
    }

    onSubmit?.({
    name: name.trim(),
    description: '',
    });

    setName('');
    setError(null);
};

const handleChange = (e) => {
    setName(e.target.value);
    if (error) setError(null);
};

return (
    <form
    className={`rl-quick-add ${error ? 'rl-field--error' : ''}`}
    onSubmit={handleSubmit}
    noValidate
    >
    <div className="rl-quick-add__row">
        <span className="rl-quick-add__icon" aria-hidden="true">
        <Icon name="add" size={18} />
        </span>

        <input
        type="text"
        className="rl-quick-add__input"
        placeholder={placeholder}
        aria-label={ariaLabel}
        value={name}
        onChange={handleChange}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'quick-add-error' : undefined}
        />
    </div>

    {error && (
        <p id="quick-add-error" className="rl-field__error" role="alert">
        {error.message}
        </p>
    )}
    </form>
);
}