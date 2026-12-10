const pad = (value) => String(value).padStart(2, '0');

export function partsToDate(dateStr, timeStr) {
  if (!dateStr) return null;

  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = (timeStr || '00:00').split(':').map(Number);

  if (
    Number.isNaN(year) ||
    Number.isNaN(month) ||
    Number.isNaN(day) ||
    Number.isNaN(hour) ||
    Number.isNaN(minute)
  ) {
    return null;
  }

  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

export function dateToParts(value) {
  if (!value) {
    return { date: '', time: '' };
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return { date: '', time: '' };
  }

  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}

export function getTodayDateString() {
  return dateToParts(new Date()).date;
}

export function formatListItemDueDate(value) {
  if (!value) return '';

  const str = String(value);
  const dateOnlyMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const date = dateOnlyMatch
    ? new Date(
        Number(dateOnlyMatch[1]),
        Number(dateOnlyMatch[2]) - 1,
        Number(dateOnlyMatch[3]),
        0,
        0,
        0,
        0
      )
    : new Date(str);

  if (Number.isNaN(date.getTime())) return str;

  const now = new Date();
  const isSameYear = date.getFullYear() === now.getFullYear();
  const isToday =
    isSameYear &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const hasTime =
    date.getHours() !== 0 ||
    date.getMinutes() !== 0 ||
    date.getSeconds() !== 0;

  if (isToday) {
    if (!hasTime) return 'Today';

    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  const dateOptions = {
    month: 'short',
    day: 'numeric',
    ...(isSameYear ? {} : { year: 'numeric' }),
  };

  if (!hasTime) {
    return date.toLocaleDateString('en-US', dateOptions);
  }

  return date.toLocaleString('en-US', {
    ...dateOptions,
    hour: 'numeric',
    minute: '2-digit',
  });
}