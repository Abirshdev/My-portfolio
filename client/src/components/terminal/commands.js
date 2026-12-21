import { repoSlug } from '../github/github.js';

export const chapters = [
  { command: 'whoami', title: 'About me', id: 'about' },
  { command: 'projects', title: 'Projects', id: 'projects' },
  { command: 'skills', title: 'Skills', id: 'skills' },
  { command: 'experience', title: 'Experience', id: 'experience' },
  { command: 'github', title: 'GitHub activity', id: 'github' },
  { command: 'reviews', title: 'Reviews', id: 'testimonials' },
  { command: 'blog', title: 'Articles', id: 'blog' },
  { command: 'contact', title: 'Contact & CV', id: 'contact' },
];

export const help = [
  ['intro', 'Replay the introduction'],
  ['tour', 'Explore one section at a time'],
  ['all', 'Read the whole portfolio'],
  ['next', 'Advance the tour'],
  ['back', 'Go back one step'],
  ['projects', 'List projects and their stacks'],
  ['open', 'Open a project by name or slug'],
  ['skills', 'List skills by category'],
  ['skills --3d', 'Explore the interactive orbit'],
  ['whoami', 'Read my bio and current focus'],
  ['experience', 'Browse projects and education'],
  ['github', 'See recent repositories'],
  ['reviews', 'Read testimonials'],
  ['blog', 'Browse articles'],
  ['contact', 'Find email and social links'],
  ['resume', 'Open my resume and download the PDF'],
  ['go', 'Jump to a section of the page'],
  ['theme', 'Switch light and dark mode'],
  ['clear', 'Clear the screen'],
  ['exit', 'Browse the regular portfolio'],
  ['help', 'Show all commands'],
];

const aliases = new Map([
  ['about', 'whoami'], ['cv', 'resume'], ['testimonials', 'reviews'],
  ['portfolio', 'all'], ['browse', 'exit'], ['home', 'intro'], ['previous', 'back'],
]);
const commands = help.map(([command]) => command);
const destinations = new Map([['home', 'home'], ['resume', 'resume'], ...chapters.map(item =>
  [item.command === 'whoami' ? 'about' : item.command, item.id])]);

export function startsInTerminal(hash) {
  return hash === '#terminal';
}

// The last step finishes the tour and returns to the introduction.
export function tourStep(command, current, chaptersInTour = chapters) {
  if (command === 'tour') return 0;
  if (current == null) return null;
  if (command === 'back') return current > 0 ? current - 1 : null;
  if (command === 'next') return current + 1 < chaptersInTour.length ? current + 1 : null;
  return null;
}

const normalize = value => value.trim().toLowerCase().replace(/[\s_-]+/g, ' ');
const projectName = value => normalize(value.replace(/^(["'])(.*)\1$/, '$2'));

export function projectSlug(project) {
  return (project.slug || project.name).toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
}

function matchesProject(project, name, exact = false) {
  const repo = repoSlug(project.github_url)?.split('/')[1];
  return [project.name, projectSlug(project), repo].filter(Boolean)
    .some(value => exact ? projectName(value) === name : projectName(value).includes(name));
}

export function suggestions(input, projects) {
  const text = input.trimStart().toLowerCase();
  if (!text) return ['help', 'projects', 'skills', 'experience', 'github', 'contact', 'resume'];
  if (/^go\s/.test(text)) return [...destinations.keys()].map(key => 'go ' + key).filter(cmd => cmd.startsWith(text));
  if (/^open\s/.test(text)) {
    const query = normalize(text.slice(5));
    return projects.filter(project => matchesProject(project, query))
      .map(project => 'open ' + project.name);
  }
  return [...commands, ...aliases.keys()].filter(cmd => cmd.startsWith(text));
}

export function complete(input, projects) {
  if (!input.trim()) return null;
  const choices = suggestions(input, projects);
  if (['go', 'open'].includes(input.trimStart().toLowerCase())) return input.trim() + ' ';
  const first = choices[0];
  if (!first || first === input) return null;
  return ['go', 'open'].includes(first) ? first + ' ' : first;
}

// Parse data and navigation intents only. Input never reaches a shell or evaluator.
export function parseCommand(input, projects) {
  const text = input.trim().replace(/\s+/g, ' ');
  const lower = text.toLowerCase();
  if (lower === 'go' || lower.startsWith('go ')) {
    const section = lower.slice(3);
    const id = destinations.get(section) || chapters.find(item => item.id === section)?.id;
    return id ? { command: 'go', id } : { error: 'Choose a section. Try go projects or go contact.' };
  }
  if (lower === 'open' || lower.startsWith('open ')) {
    const name = projectName(text.slice(5));
    if (!name) return { error: 'Use open followed by a project name. Try projects to see the list.' };
    const exact = projects.filter(project => matchesProject(project, name, true));
    const matches = exact.length ? exact : projects.filter(project => matchesProject(project, name));
    if (matches.length === 1) return { command: 'open', project: matches[0] };
    if (matches.length) return { error: 'More than one match. Choose ' + matches.map(p => p.name).join(' or ') + '.' };
    return { error: 'Project not found. Try projects to see the list.' };
  }
  const command = aliases.get(lower) ?? lower;
  if (!commands.includes(command)) return { error: 'Unknown command. Type help to see the available commands.' };
  return { command };
}

export function recall(history, position, draft, direction) {
  const index = Math.min(history.length, Math.max(0, position + direction));
  return { index, text: history[index] ?? draft };
}

export function isTerminalShortcut(event) {
  if (event.isComposing || event.altKey || event.metaKey) return false;
  if (event.ctrlKey) return event.key === '~' || event.key === '`' || event.code === 'Backquote';
  if (event.key !== '`' || event.shiftKey) return false;
  const target = event.target;
  return !target?.isContentEditable && !target?.closest?.('input,textarea,select,[role="textbox"]');
}
