export const fields = {
  name: { label: 'Full name', placeholder: 'Your name', max: 100, autoComplete: 'name' },
  email: { label: 'Email', placeholder: 'you@example.com', max: 254, autoComplete: 'email' },
  subject: { label: 'Subject', placeholder: 'Project inquiry', max: 180, optional: true },
  company: { label: 'Company', placeholder: 'Organization', max: 80, optional: true, autoComplete: 'organization' },
  role: { label: 'Role', placeholder: 'Position you’re hiring for', max: 80, optional: true },
  message: { label: 'Message', placeholder: 'Tell me about your project…', max: 5000 },
};

export function contactFields(hiring) {
  const { name, email, subject, message, company, role } = fields;
  if (!hiring) return { name, email, subject, message };
  return { name, email, company, role, message: {
    ...message, optional: true, max: 4800, placeholder: 'Team, work arrangement, timeline or a link to the role…',
  } };
}

export function validate(values, hiring = false) {
  const errors = {};
  for (const [key, field] of Object.entries(contactFields(hiring))) {
    const value = values[key] ?? '';
    const text = value.trim();
    if (!field.optional && !text) errors[key] = 'Enter your ' + field.label.toLowerCase() + '.';
    else if (value.length > field.max) errors[key] = 'Use at most ' + field.max + ' characters.';
    else if (key !== 'message' && /[\r\n]/.test(value)) errors[key] = 'Use a single line.';
    else if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
      errors[key] = 'Enter an address like you@example.com.';
    }
  }
  return errors;
}

// Keep the existing inbox schema and never submit fields from the hidden mode.
export function contactPayload(values, hiring) {
  const { name, email, subject = '', message = '', company = '', role = '' } = values;
  const sender = { name: name.trim(), email: email.trim() };
  if (!hiring) return { ...sender, subject: subject.trim(), message: message.trim() };
  const details = [company.trim() && 'Company · ' + company.trim(), role.trim() && 'Role · ' + role.trim()]
    .filter(Boolean).join('\n');
  return {
    ...sender,
    subject: 'Hiring inquiry' + (role.trim() ? ' — ' + role.trim() : ''),
    message: [details, message.trim()].filter(Boolean).join('\n\n') || 'Hiring inquiry · No additional details provided.',
  };
}

// An explicit fallback only. Opening a mail draft never silently resends a POST.
export function emailDraft(address, payload) {
  const subject = encodeURIComponent(payload.subject || 'Portfolio inquiry');
  const body = encodeURIComponent([payload.message, payload.name, payload.email].join('\n\n'));
  return 'mailto:' + address + '?subject=' + subject + '&body=' + body;
}
