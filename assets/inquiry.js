const form = document.getElementById('inquiry');
const fields = Array.from(form.querySelectorAll('input, select, textarea'));
const service = document.getElementById('service');
const language = document.getElementById('language');
const hints = new Map(fields.map(field => [field, field.getAttribute('aria-describedby')]));
const summary = document.getElementById('error-summary');
const summaryList = summary.querySelector('ul');
const confirmation = document.getElementById('confirmation');
const languages = document.querySelectorAll('.languages a');
const allowedServices = ['business', 'personal'];

function syncLanguageLinks() {
  languages.forEach(link => {
    const href = link.getAttribute('href').split('?')[0];
    const query = allowedServices.includes(service.value) ? `?service=${service.value}` : '';
    link.setAttribute('href', href + query);
  });
}

function updateError(field) {
  const value = field.value.trim();
  const invalid = !value || !field.validity.valid || (field.maxLength >= 0 && value.length > field.maxLength);
  const error = document.getElementById(`${field.id}-error`);
  const hint = hints.get(field);

  error.hidden = !invalid;
  if (invalid) {
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', hint ? `${hint} ${error.id}` : error.id);
    return [field.id, error.textContent];
  }
  field.removeAttribute('aria-invalid');
  if (hint) field.setAttribute('aria-describedby', hint);
  else field.removeAttribute('aria-describedby');
  return null;
}

function updateSummary() {
  const errors = fields.map(updateError).filter(Boolean);
  summaryList.replaceChildren();
  errors.forEach(([id, message]) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#${id}`;
    link.textContent = message;
    item.append(link);
    summaryList.append(item);
  });
  summary.hidden = errors.length === 0;
  return errors.length;
}

form.addEventListener('submit', event => {
  event.preventDefault();

  if (updateSummary()) {
    summary.focus();
    return;
  }

  const selectedService = service.value;
  const replyLanguage = language.value;
  form.reset();
  service.value = selectedService;
  language.value = replyLanguage;
  form.hidden = true;
  confirmation.hidden = false;
  confirmation.querySelector('h2').focus();
});

form.addEventListener('input', () => {
  if (!summary.hidden) updateSummary();
});
service.addEventListener('change', syncLanguageLinks);
summaryList.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link) {
    event.preventDefault();
    document.getElementById(link.hash.slice(1)).focus();
  }
});
document.getElementById('new-inquiry').addEventListener('click', () => {
  confirmation.hidden = true;
  form.hidden = false;
  service.focus();
});

const requestedService = new URLSearchParams(location.search).get('service');
if (allowedServices.includes(requestedService)) service.value = requestedService;
syncLanguageLinks();
form.hidden = false;
