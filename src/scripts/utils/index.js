import flatpickr from 'flatpickr';
import 'flatpickr/dist/flatpickr.css';

export function setupSkipToContent(element, mainContent) {
  element?.addEventListener('click', () => mainContent.focus());
}

export function formatDisplayDateId(ymd) {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${ymd}T00:00:00Z`));
}

export function setupDatePicker(inputEl, availableDates, defaultDate, onDateSelect) {
  inputEl._flatpickr?.destroy();
  return flatpickr(inputEl, {
    dateFormat: 'Y-m-d',
    enable: availableDates,
    defaultDate,
    onChange: (_selectedDates, date) => onDateSelect?.(date),
  });
}

export function resetPredict(predictResult, defaults = {}) {
  const form = document.querySelector('#predict-form');
  form?.reset();
  for (const [name, value] of Object.entries(defaults)) {
    const field = form?.elements.namedItem(name);
    if (field) field.value = value;
  }
  predictResult?.unmount();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
