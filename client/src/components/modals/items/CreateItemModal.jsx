import { useState, useEffect } from 'react';
import MainModal from '../../common/MainModal';
import Button from '../../common/Button';
import SelectDropdown from '../../common/SelectDropdown';
import {
  validateItemName,
  validateItemDescription,
  validateDueDate,
  createValidationError,
} from '../../../utils/validation';
import { partsToDate, getTodayDateString } from '../../../utils/dateTime';
import './CreateItemModal.css';

const PRIORITY_OPTIONS = [
  { value: '', label: 'None' },
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
];

export default function CreateItemModal({
  isOpen,
  onClose,
  onSubmit,
  listType = 'CHECK',
}) {
  const normalizedType = String(listType || 'CHECK').toUpperCase();
  const isTodo = normalizedType === 'TODO';
  const isGeneral = normalizedType === 'GENERAL';

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setName('');
      setDescription('');
      setPriority('');
      setDueDate('');
      setDueTime('');
      setErrors({});
    }
  }, [isOpen]);

  const clearFieldError = (field) => {
    setErrors((currentErrors) => {
      if (!currentErrors[field]) return currentErrors;

      const updatedErrors = { ...currentErrors };
      delete updatedErrors[field];
      return updatedErrors;
    });
  };

  const handleFieldChange = (field, value, setter) => {
    setter(value);
    clearFieldError(field);
  };

  const handleClearDueDate = () => {
    setDueDate('');
    setDueTime('');
    clearFieldError('dueDate');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    let isoDueDate = null;

    if (isTodo && (dueDate || dueTime)) {
      const resolvedDate = dueDate || getTodayDateString();
      const resolvedTime = dueTime || '00:00';
      const instant = partsToDate(resolvedDate, resolvedTime);
      isoDueDate = instant ? instant.toISOString() : null;
    }

    const validationErrors = {
      name: createValidationError(validateItemName(name), 'name'),
      description: createValidationError(
        validateItemDescription(description),
        'description'
      ),
    };

    if (isTodo) {
      validationErrors.dueDate = createValidationError(
        validateDueDate(isoDueDate),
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
      itemData.dueDate = isoDueDate;
      itemData.priority = priority || null;
    }

    onSubmit(itemData);
  };

  const modalTitle = isTodo || isGeneral ? 'Add item' : 'Add checklist item';
  const namePlaceholder = isTodo
    ? 'e.g., Audit responsive breakpoints'
    : isGeneral
      ? 'e.g., Milk, eggs, and sourdough'
      : 'e.g., Pack passport and chargers';

  return (
    <MainModal isOpen={isOpen} onClose={onClose} title={modalTitle}>
      <form className="rl-modal-form" onSubmit={handleSubmit} noValidate>
        <div className="rl-modal-form__body">
          {isTodo && (
            <p className="rl-modal-form__subtitle">
              Add a task with optional priority, due date, and time.
            </p>
          )}

          <div className={`rl-field ${errors.name ? 'rl-field--error' : ''}`}>
            <label htmlFor="create-item-name" className="rl-field__label">
              Name
            </label>
            <input
              id="create-item-name"
              type="text"
              placeholder={namePlaceholder}
              className="rl-input"
              value={name}
              onChange={(e) =>
                handleFieldChange('name', e.target.value, setName)
              }
              aria-invalid={Boolean(errors.name)}
              aria-describedby={
                errors.name ? 'create-item-name-error' : undefined
              }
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
            <>
              <div className="rl-field">
                <label
                  htmlFor="create-item-priority"
                  className="rl-field__label"
                >
                  Priority (Optional)
                </label>
                <SelectDropdown
                  id="create-item-priority"
                  ariaLabel="Priority"
                  value={priority}
                  onChange={setPriority}
                  options={PRIORITY_OPTIONS}
                />
              </div>

              <div
                className={`rl-field ${
                  errors.dueDate ? 'rl-field--error' : ''
                }`}
              >
                <label
                  htmlFor="create-item-due-date"
                  className="rl-field__label"
                >
                  Due Date &amp; Time (Optional)
                </label>

                <div className="rl-due-group">
                  <div className="rl-due-group__inputs">
                    <input
                      id="create-item-due-date"
                      type="date"
                      className="rl-due-group__input"
                      value={dueDate}
                      onChange={(e) =>
                        handleFieldChange('dueDate', e.target.value, setDueDate)
                      }
                      aria-label="Due date"
                      aria-invalid={Boolean(errors.dueDate)}
                      aria-describedby={
                        errors.dueDate ? 'create-item-due-error' : undefined
                      }
                    />

                    <span className="rl-due-group__divider" aria-hidden="true" />

                    <input
                      id="create-item-due-time"
                      type="time"
                      className="rl-due-group__input rl-due-group__input--time"
                      value={dueTime}
                      onChange={(e) =>
                        handleFieldChange('dueDate', e.target.value, setDueTime)
                      }
                      aria-label="Due time"
                    />
                  </div>

                  {(dueDate || dueTime) && (
                    <button
                      type="button"
                      className="rl-due-group__clear"
                      onClick={handleClearDueDate}
                      aria-label="Clear due date and time"
                    >
                      Clear
                    </button>
                  )}
                </div>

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
            </>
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