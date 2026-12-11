// A stylesheet imported `with { type: 'text' }` is its CSS as a string (esbuild).
declare module '*.css' {
  const css: string;
  export default css;
}
