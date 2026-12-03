// Is there a graphics chip for WebGL? Browsers without one draw it on the
// processor: the hero scene then blocks the page for seconds (PageSpeed's
// servers are like that too). Such visitors get still pictures instead.
let known: boolean | null = null;
export function hasGpu(): boolean {
  if (known !== null) return known;
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  // Chrome ignores the flag with its software renderer: read the name too.
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const name = gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : '';
  known = !!gl && !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return known;
}
