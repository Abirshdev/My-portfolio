import { repoSlug } from '../components/github/github.js';

// Match by repository, as project IDs differ between Supabase and the bundled list.
// Only claim individual work supported by commits. Leave solo/team labels open
// where repository history alone cannot establish the scope of collaboration.
const studies = {
  'abirshdev/shqms': {
    type: 'Full-stack development',
    problem: 'Patients need to see their place in a department queue. Doctors need to call the next person without losing track of who is waiting.',
    contribution: 'I built the queue and dashboard workflow and connected the deployed React client to the Express API, including cross-origin configuration.',
    flow: ['Patient check-in', 'Department queue', 'Doctor dashboard'],
    decisions: [
      'React gives patients, doctors and administrators separate views of the same queue. Express handles requests and MongoDB stores queue records.',
      'Socket.IO pushes changes as doctors call patients. This avoids repeated polling, but a reconnecting client needs to refresh its queue state.',
    ],
    result: 'Patients can join a department queue and follow changes as a doctor advances it. SMS delivery still needs a provider.',
    image: '/projects/hospital.webp', height: 430, caption: 'Hospital Queue sign-in and patient registration links',
    commit: '98ca5232a14629ccfb5e03de5c922a70abc8e220', proof: 'Client and API configuration',
  },
  'abirshdev/campuspcsystem': {
    type: 'Team project · Bahir Dar University',
    problem: 'Campus staff need to match a computer to its registered student and review when the device passed through a gate.',
    contribution: 'Getanew and I developed the campus application together. My contributions included server startup and MongoDB connection handling.',
    flow: ['Student & PC register', 'Gate check', 'Entry and exit history'],
    decisions: [
      'The registration and history screens use plain JavaScript and HTML. This keeps the client small, with explicit DOM updates when a record changes.',
      'Express separates administrator access, student records and history. Storing events separately in MongoDB preserves past gate activity, at the cost of looking up a student when reviewing their history.',
    ],
    result: 'Staff can register a device against a student, log a crossing and review timestamped entries and exits.',
    image: '/projects/campus.webp', height: 615, caption: 'Campus PC home page with administrator login and device registration',
    commit: '2f51718d1d7098b790f66f1078228cd535ffe688', proof: 'Server and database changes',
  },
  'abirshdev/smartgrocery': {
    type: 'Full-stack development',
    problem: 'Shoppers need to compare groceries by category, keep their selections as they browse and review the order after checkout.',
    contribution: 'I worked on the shopping cart and checkout and integrated Chapa across the order model, payment routes and payment result page.',
    flow: ['Product catalog', 'Cart & checkout', 'Payments & orders'],
    decisions: [
      'React Context shares the cart between the product and checkout screens. It avoids an extra state library, but components that read the cart need to update together.',
      'Node.js routes separate order records from payment handling. A hosted checkout keeps payment entry with the provider and adds a return step that the app must reconcile with the order.',
    ],
    result: 'The storefront connects category browsing to a cart, checkout and order history. The linked change shows the payment flow on both sides of the API.',
    image: '/projects/grocery.webp', height: 615, caption: 'SmartGrocery storefront with the shopping cart and category browser',
    commit: '285bf830e17e569554d279668a9863a082f54690', proof: 'Chapa integration',
  },
};

export function studyFor(project) {
  const slug = repoSlug(project.github_url);
  return project.is_featured && slug ? studies[slug.toLowerCase()] : undefined;
}
