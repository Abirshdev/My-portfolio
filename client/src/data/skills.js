// Preserve the original self-ratings (including shared ratings for grouped skills).
// Only explicit technology tags can associate a project with a skill.
export const skills = [
  { name: 'React', category: 'Frontend', rating: 85 },
  { name: 'Node.js', category: 'Backend', rating: 88 },
  { name: 'MongoDB', category: 'Database', rating: 82 },
  { name: 'JavaScript', category: 'Languages', rating: 90 },
  { name: 'Express', category: 'Backend', rating: 88, aliases: ['Express.js'] },
  { name: 'Vue.js', category: 'Frontend', rating: 85, aliases: ['Vue'] },
  { name: 'HTML5', category: 'Frontend', rating: 95, aliases: ['HTML'] },
  { name: 'Python', category: 'Languages', rating: 70 },
  { name: 'Git', category: 'Tools' },
  { name: 'CSS3', category: 'Frontend', rating: 95, aliases: ['CSS'] },
  { name: 'TypeScript', category: 'Languages', rating: 90 },
  { name: 'Figma', category: 'Tools' },
];

export function projectsForSkill(skill, projects) {
  const names = [skill.name, ...(skill.aliases || [])].map(name => name.toLowerCase());
  return projects.filter(project =>
    project.tags?.some(tag => names.includes(tag.trim().toLowerCase()))
  );
}
