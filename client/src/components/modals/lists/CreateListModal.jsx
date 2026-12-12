import { useState, useEffect } from 'react';
import MainModal from '../../common/MainModal';
import Button from '../../common/Button';
import Icon from '../../common/Icon';
import './CreateListModal.css';

const LIST_TYPES = [
  {
    value: 'TODO',
    label: 'To-do',
    icon: 'check_box',
    title: 'To-do List',
    description: 'Manage tasks, deadlines, priorities, and completion status.',
  },
  {
    value: 'GENERAL',
    label: 'General',
    icon: 'format_list_bulleted',
    title: 'General List',
    description: 'Create and organize lists and notes.',
  },
  {
    value: 'CHECK',
    label: 'Check',
    icon: 'checklist',
    title: 'Check List',
    description: 'Track checkable list and their completion progress.',
  },
];

export default function CreateListModal({
  isOpen,
  onClose,
  onSubmit,
  defaultType = 'TODO',
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState(defaultType);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setName('');
      setDescription('');
      setType(defaultType);
      setErrors({});
    }
  }, [isOpen, defaultType]);

  const activeTypeInfo =
    LIST_TYPES.find((option) => option.value === type) || LIST_TYPES[0];

  const handleFieldChange = (field, value, setter) => {
    setter(value);

    setErrors((currentErrors) => {
      if (!currentErrors[field]) return currentErrors;

      const updatedErrors = { ...currentErrors };
      delete updatedErrors[field];
      return updatedErrors;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      newErrors.name = { message: 'Please enter a name for your list.' };
    } else if (trimmedName.length > 100) {
      newErrors.name = { message: 'Please keep your list name within 100 characters.' };
    }

    if (trimmedDescription.length > 500) {
      newErrors.description = {
        message: 'Please keep your list description within 500 characters.',
      };
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    onSubmit?.({
      name: trimmedName,
      description: trimmedDescription,
      type,
    });
  };

  return (
    <MainModal
      isOpen={isOpen}
      onClose={onClose}
      title="Create new list"
    >
      <form
        className="rl-modal-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="rl-modal-form__body">
          <p className="rl-modal-form__subtitle">
            Choose a name and list type.
          </p>

          <div className={`rl-field ${errors.name ? 'rl-field--error' : ''}`.trim()}>
            <label htmlFor="create-list-name" className="rl-field__label">
              Name
            </label>
            <input
              id="create-list-name"
              type="text"
              placeholder="What is the list name?"
              className="rl-input"
              value={name}
              onChange={(e) =>
                handleFieldChange('name', e.target.value, setName)
              }
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'create-list-name-error' : undefined}
            />

            {errors.name && (
              <p
                id="create-list-name-error"
                className="rl-field__error"
                role="alert"
              >
                {errors.name.message}
              </p>
            )}
          </div>

          <div
            className={`rl-field ${
              errors.description ? 'rl-field--error' : ''
            }`.trim()}
          >
            <label htmlFor="create-list-desc" className="rl-field__label">
              Description (Optional)
            </label>
            <textarea
              id="create-list-desc"
              rows={2}
              placeholder="What is this list for?"
              className="rl-input rl-textarea"
              value={description}
              onChange={(e) =>
                handleFieldChange('description', e.target.value, setDescription)
              }
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? 'create-list-desc-error' : undefined
              }
            />

            {errors.description && (
              <p
                id="create-list-desc-error"
                className="rl-field__error"
                role="alert"
              >
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="rl-field">
            <span className="rl-field__label">List Type</span>

            <div
              className="rl-list-type-grid"
              role="radiogroup"
              aria-label="List type"
            >
              {LIST_TYPES.map((option) => {
                const isSelected = type === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`rl-list-type-btn ${isSelected ? 'is-selected' : ''}`.trim()}
                    onClick={() => setType(option.value)}
                  >
                    <Icon name={option.icon} size={16} />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="rl-list-type-helper">
              <Icon
                name={activeTypeInfo.icon}
                size={18}
                className="rl-list-type-helper__icon"
              />
              <div className="rl-list-type-helper__copy">
                <span className="rl-list-type-helper__title">
                  {activeTypeInfo.title}
                </span>
                <p className="rl-list-type-helper__desc">
                  {activeTypeInfo.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        <footer className="rl-modal-form__footer">
          <Button variant="secondary" label="Cancel" onClick={onClose} />
          <Button variant="primary" label="Create List" type="submit" />
        </footer>
      </form>
    </MainModal>
  );
}