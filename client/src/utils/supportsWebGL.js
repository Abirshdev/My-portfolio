// Probe before loading Three. The renderer creates its own context only
// when needed, so release the temporary context immediately.
export function supportsWebGL(canvas) {
  try {
    const context = canvas.getContext('webgl2');
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
