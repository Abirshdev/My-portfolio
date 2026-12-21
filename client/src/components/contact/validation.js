export const fields = {
  name: { label: 'Full name', placeholder: 'Your name', max: 100, autoComplete: 'name' },
  email: { label: 'Email', placeholder: 'you@example.com', max: 254, autoComplete: 'email' },
  subject: { label: 'Subject', placeholder: 'Project inquiry', max: 180, optional: true },
  message: { label: 'Message', placeholder: 'Tell me about your project…', max: 5000 },
};

export function validate(values) {
  const errors = {};
  for (const [key, field] of Object.entries(fields)) {
    const text = values[key].trim();
    if (!field.optional && !text) errors[key] = 'Enter your ' + field.label.toLowerCase() + '.';
    else if (text.length > field.max) errors[key] = 'Use at most ' + field.max + ' characters.';
    else if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
      errors[key] = 'Enter an address like you@example.com.';
    }
  }
  return errors;
}
