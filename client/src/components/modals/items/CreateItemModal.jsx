import { useState, useEffect } from 'react';
import MainModal from '../../common/MainModal';
import Button from '../../common/Button';
import {
  validateItemName,
  validateItemDescription,
  validateDueDate,
  createValidationError,
} from '../../../utils/validation';
import './CreateItemModal.css';

export default function CreateItemModal({
  isOpen,
  onClose,
  onSubmit,
  listType = 'check',
}) {
  const isTodo = listType === 'todo';

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('');

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setName('');
      setDescription('');
      setDueDate('');
      setPriority('');
      setErrors({});
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = {
      name: createValidationError(
        validateItemName(name),
        'name'
      ),
      description: createValidationError(
        validateItemDescription(description),
        'description'
      ),
    };

    if (isTodo) {
      validationErrors.dueDate = createValidationError(
        validateDueDate(dueDate || null),
        'dueDate'
      );
    }

    const newErrors = Object.fromEntries(
      Object.entries(validationErrors).filter(([, error]) => error !== null)
    );

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    const itemData = {
      name: name.trim(),
      description: description.trim(),
    };

    if (isTodo) {
      itemData.dueDate = dueDate || null;
      itemData.priority = priority || null;
    }

    onSubmit(itemData);
  };

  const handleFieldChange = (field, value, setter) => {
    setter(value);

    setErrors((currentErrors) => {
      if (!currentErrors[field]) return currentErrors;

      const updatedErrors = { ...currentErrors };
      delete updatedErrors[field];

      return updatedErrors;
    });
  };

  return (
    <MainModal
      isOpen={isOpen}
      onClose={onClose}
      title={isTodo ? 'Add item' : 'Add checklist item'}
    >
      <form
        className="rl-modal-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="rl-modal-form__body">
          {isTodo && (
            <p className="rl-modal-form__subtitle">
              Add a task with optional due date and priority.
            </p>
          )}

          <div className={`rl-field ${errors.name ? 'rl-field--error' : ''}`}>
            <label htmlFor="create-item-name" className="rl-field__label">
              Name
            </label>
            <input
              id="create-item-name"
              type="text"
              placeholder={
                isTodo
                  ? 'e.g., Audit responsive breakpoints'
                  : 'e.g., Pack passport and chargers'
              }
              className="rl-input"
              value={name}
              onChange={(e) =>
                handleFieldChange('name', e.target.value, setName)
              }
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'create-item-name-error' : undefined}
            />

            {errors.name && (
              <p
                id="create-item-name-error"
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
            }`}
          >
            <label htmlFor="create-item-desc" className="rl-field__label">
              Description (Optional)
            </label>
            <textarea
              id="create-item-desc"
              rows={2}
              placeholder="Add notes..."
              className="rl-input rl-textarea"
              value={description}
              onChange={(e) =>
                handleFieldChange(
                  'description',
                  e.target.value,
                  setDescription
                )
              }
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? 'create-item-desc-error' : undefined
              }
            />

            {errors.description && (
              <p
                id="create-item-desc-error"
                className="rl-field__error"
                role="alert"
              >
                {errors.description.message}
              </p>
            )}
          </div>

          {isTodo && (
            <div className="rl-field-row">
              <div
                className={`rl-field ${
                  errors.dueDate ? 'rl-field--error' : ''
                }`}
              >
                <label htmlFor="create-item-due" className="rl-field__label">
                  Due Date (Optional)
                </label>
                <input
                  id="create-item-due"
                  type="date"
                  className="rl-input"
                  value={dueDate}
                  onChange={(e) =>
                    handleFieldChange('dueDate', e.target.value, setDueDate)
                  }
                  aria-invalid={Boolean(errors.dueDate)}
                  aria-describedby={
                    errors.dueDate ? 'create-item-due-error' : undefined
                  }
                />

                {errors.dueDate && (
                  <p
                    id="create-item-due-error"
                    className="rl-field__error"
                    role="alert"
                  >
                    {errors.dueDate.message}
                  </p>
                )}
              </div>

              <div className="rl-field">
                <label
                  htmlFor="create-item-priority"
                  className="rl-field__label"
                >
                  Priority (Optional)
                </label>
                <select
                  id="create-item-priority"
                  className="rl-input"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="">None</option>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
            </div>
          )}
        </div>

        <footer className="rl-modal-form__footer">
          <Button variant="secondary" label="Cancel" onClick={onClose} />
          <Button variant="primary" label="Add item" type="submit" />
        </footer>
      </form>
    </MainModal>
  );
}