// Keep the public download, availability and role preferences in one place.
// Leave roles empty to use the job title from the portfolio settings.
export const resume = {
  pdf: '/Abirsh%20CV.pdf',
  filename: 'Abirham-Demilew-CV.pdf',
  availability: 'Available for work',
  roles: [],
  workPreference: 'Open to remote work',
  stack: ['React', 'Node.js', 'Express', 'MongoDB'],
};

// Each entry accepts a type, title, organization, period and bullets.
// Project dates refer to public commits, not employment periods.
export const background = [
  {
    id: 'degree', type: 'Education', title: 'BSc in Computer Science',
    company: 'Bahir Dar University', period: '2024 – 2028 (expected)',
    bullets: ['Studying programming, computer networks and systems fundamentals.'],
  },
  {
    id: 'grocery', type: 'Solo project', title: 'Smart Grocery', period: 'Jul 2026',
    bullets: ['Connected the shopping cart and checkout to the order API.', 'Integrated Chapa payment handling into the checkout flow.'],
  },
  {
    id: 'hospital', type: 'Solo project', title: 'Smart Hospital Queue Management', period: 'May 2026',
    bullets: ['Built department queues with live updates for patients and doctors.', 'Configured the React deployment and cross-origin access to the API.'],
  },
  {
    id: 'campus', type: 'Team project', title: 'Campus PC Entry & Exit Monitoring', period: 'Apr 2026',
    company: 'Bahir Dar University',
    bullets: ['Co-developed a device register and timestamped gate history with Getanew.', 'Worked on server startup and MongoDB connection handling.'],
  },
  {
    id: 'training', type: 'Certifications', title: '5 Million Ethiopian Coders',
    bullets: ['Completed training in artificial intelligence, web development, application development and data analysis.'],
  },
  {
    id: 'speaking', type: 'Certification', title: 'Toastmasters Club',
    bullets: ['Practiced public speaking and leadership as a certified member.'],
  },
];

// Hide demo rows shared by the offline store and the original database seed.
// New entries from the experience editor can include internships, freelance
// work or open source contributions without assigning employers to projects.
const demoProjects = new Set(['Smart Hospital Queue Management (SHQMS)', 'Campus PC Monitoring System', 'Smart Grocery Solutions']);
const demoReviews = new Set(['Dr. Rahel T.', 'Ato Tesfaye M.', 'Solomon A.']);

export function buildTimeline(rows) {
  const additional = rows.filter(row => row?.title && !demoProjects.has(row.company))
    .map(row => ({
      ...row, type: row.type || 'Experience',
      bullets: row.description?.split(/\r?\n/).map(line => line.trim().replace(/^[-•]\s*/, '')).filter(Boolean) || [],
    }));
  return [...additional, ...background];
}

export function publicReviews(rows) {
  return rows.filter(row => row?.content && row.author_name && !demoReviews.has(row.author_name));
}
