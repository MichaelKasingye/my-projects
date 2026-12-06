// Interest-form validation and message building. Rules live in data/interest-rules.json.

const RULES_URL = new URL('../../../data/interest-rules.json', import.meta.url);
let rulesPromise;
export function loadRules() {
  rulesPromise ||= fetch(RULES_URL).then((r) => r.json());
  return rulesPromise;
}

export const LABELS = {
  fullName: 'Full name', email: 'Email', phone: 'Phone', organisation: 'Organisation', country: 'Country',
  product: 'Product', industry: 'Industry', interestType: 'Interest type', message: 'Message',
};

/** @returns {Record<string,string>} errors by field */
export function validateInterest(values, rules) {
  const errors = {};
  for (const key of rules.required) {
    if (!String(values[key] ?? '').trim()) errors[key] = `${LABELS[key]} is required.`;
  }
  for (const [key, max] of Object.entries(rules.maxLength)) {
    if (!errors[key] && String(values[key] ?? '').length > max) errors[key] = `${LABELS[key]} must be ${max} characters or fewer.`;
  }
  if (!errors.email && values.email && !new RegExp(rules.emailPattern).test(values.email)) errors.email = 'Enter a valid email address, like name@company.com.';
  if (values.phone && !new RegExp(rules.phonePattern).test(values.phone)) errors.phone = 'Use digits, spaces, +, ( ) or - only.';
  if (!errors.interestType && values.interestType && !rules.types.some((t) => t.value === values.interestType)) errors.interestType = 'Choose an interest type from the list.';
  if (!errors.country && values.country && !rules.countries.includes(values.country)) errors.country = 'Choose a country from the list.';
  if (!errors.message && values.message && values.message.trim().length < rules.minMessageLength) errors.message = `Tell us a little more (at least ${rules.minMessageLength} characters).`;
  return errors;
}

/** Build the subject and body the visitor will send. */
export function buildMessage(values, { rules, productName, industryName, source, studioName }) {
  const type = rules.types.find((t) => t.value === values.interestType)?.label || values.interestType;
  const subject = productName ? `${studioName}: ${type} (${productName})` : `${studioName}: ${type}`;
  const lines = [
    `Interest type: ${type}`,
    `Product: ${productName || 'General enquiry'}`,
    `Industry: ${industryName || 'Not specified'}`,
    '',
    `Name: ${values.fullName}`,
    `Email: ${values.email}`,
    values.phone ? `Phone: ${values.phone}` : null,
    values.organisation ? `Organisation: ${values.organisation}` : null,
    `Country: ${values.country}`,
    '',
    'Message:',
    values.message.trim(),
    '',
    `Sent from: ${source}`,
  ].filter((l) => l !== null);
  return { subject, body: lines.join('\n') };
}

/** mailto: link, trimmed so the encoded URL stays under maxLength. */
export function mailtoLink(to, subject, body, maxLength = 1800) {
  const build = (b) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(b)}`;
  let url = build(body);
  if (url.length <= maxLength) return { url, trimmed: false };
  const note = '\n\n[Message shortened to fit an email link. Please paste the full text from the page if needed.]';
  let cut = body.length;
  while (cut > 0 && build(body.slice(0, cut) + note).length > maxLength) cut -= 20;
  url = build(body.slice(0, Math.max(0, cut)) + note);
  return { url, trimmed: true };
}

export function whatsappLink(number, text) {
  const digits = String(number || '').replace(/\D/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
