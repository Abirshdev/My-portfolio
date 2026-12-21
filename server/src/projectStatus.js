export const validStatus = status => status === 'live' || status === 'in_progress';

export function withStatus(project) {
  if (validStatus(project.status)) return project;
  const published = typeof project.live_url === 'string' && /^https?:\/\/[^\s/]+/i.test(project.live_url.trim());
  return { ...project, status: published ? 'live' : 'in_progress' };
}

// During rollout, keep the previous schema usable only if its derived status
// is identical. Never report success after dropping a user's explicit choice.
export async function writeProject(write, values) {
  const result = await write(values);
  const { error } = result;
  if (!['PGRST204', '42703'].includes(error?.code) || !/\bstatus\b/i.test(error.message)) return result;
  const { status, ...legacy } = values;
  if (legacy.live_url === undefined || withStatus(legacy).status !== status) {
    return { migrationRequired: true };
  }
  return write(legacy);
}
