export const help = [
  ['help', 'Show available commands'],
  ['whoami / about', 'Read my bio and current focus'],
  ['skills', 'List skills by category'],
  ['skills --3d', 'Explore the interactive orbit'],
  ['projects', 'List projects and their stacks'],
  ['open <project-name>', 'Inspect a project'],
  ['contact', 'Find email and social links'],
  ['theme', 'Switch light and dark mode'],
  ['clear', 'Clear the screen'],
  ['exit', 'Close this terminal'],
];

const commands = help.flatMap(([label]) => label.replace(' <project-name>', '').split(' / '));
const normalize = value => value.trim().toLowerCase().replace(/[\s_-]+/g, ' ');
const projectName = value => normalize(value.replace(/^(["'])(.*)\1$/, '$2'));

export function suggestions(input, projects) {
  const text = input.trimStart().toLowerCase();
  if (!text) return ['help', 'whoami', 'projects', 'open', 'skills', 'skills --3d', 'contact', 'theme'];
  if (/^open\s/.test(text)) {
    const query = normalize(text.slice(5));
    return projects.filter(project => normalize(project.name).includes(query))
      .map(project => 'open ' + project.name);
  }
  return commands.filter(cmd => cmd.startsWith(text));
}

export function complete(input, projects) {
  if (!input.trim()) return null;
  const choices = suggestions(input, projects);
  if (input.trimStart().toLowerCase() === 'open') return 'open ';
  const first = choices[0];
  if (!first || first === input) return null;
  return first === 'open' ? 'open ' : first;
}

// Parse data and navigation intents only. Input never reaches a shell or evaluator.
export function parseCommand(input, projects) {
  const text = input.trim().replace(/\s+/g, ' ');
  const lower = text.toLowerCase();
  if (lower === 'open' || lower.startsWith('open ')) {
    const name = projectName(text.slice(5));
    if (!name) return { error: 'Use open followed by a project name. Try projects to see the list.' };
    const exact = projects.find(project => projectName(project.name) === name);
    if (exact) return { command: 'open', project: exact };
    const matches = projects.filter(project => projectName(project.name).includes(name));
    if (matches.length === 1) return { command: 'open', project: matches[0] };
    if (matches.length) return { error: 'More than one match. Choose ' + matches.map(p => p.name).join(' or ') + '.' };
    return { error: 'Project not found. Try projects to see the list.' };
  }
  if (!commands.includes(lower)) return { error: 'Unknown command. Type help to see the available commands.' };
  return { command: lower === 'about' ? 'whoami' : lower };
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
