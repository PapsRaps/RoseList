import { useState, useEffect } from 'react';
import MainModal from '../../common/MainModal';
import Button from '../../common/Button';

export default function EditListModal({
  isOpen,
  list,
  onClose,
  onSubmit,
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen && list) {
      setName(list.name ?? list.title ?? '');
      setDescription(list.description ?? '');
      setErrors({});
    }
  }, [isOpen, list]);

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
    if (!list) return;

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
      id: list.id,
      name: trimmedName,
      description: trimmedDescription,
    });
  };

  return (
    <MainModal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit list"
    >
      <form
        className="rl-modal-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="rl-modal-form__body">
          <div className={`rl-field ${errors.name ? 'rl-field--error' : ''}`.trim()}>
            <label htmlFor="edit-list-name" className="rl-field__label">
              Name
            </label>
            <input
              id="edit-list-name"
              type="text"
              placeholder="e.g. Sprint Planning"
              className="rl-input"
              value={name}
              onChange={(e) =>
                handleFieldChange('name', e.target.value, setName)
              }
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'edit-list-name-error' : undefined}
            />

            {errors.name && (
              <p
                id="edit-list-name-error"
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
            <label htmlFor="edit-list-desc" className="rl-field__label">
              Description (Optional)
            </label>
            <textarea
              id="edit-list-desc"
              rows={2}
              placeholder="What is this list for?"
              className="rl-input rl-textarea"
              value={description}
              onChange={(e) =>
                handleFieldChange('description', e.target.value, setDescription)
              }
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? 'edit-list-desc-error' : undefined
              }
            />

            {errors.description && (
              <p
                id="edit-list-desc-error"
                className="rl-field__error"
                role="alert"
              >
                {errors.description.message}
              </p>
            )}
          </div>
        </div>

        <footer className="rl-modal-form__footer">
          <Button variant="secondary" label="Cancel" onClick={onClose} />
          <Button variant="primary" label="Save Changes" type="submit" />
        </footer>
      </form>
    </MainModal>
  );
}