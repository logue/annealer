declare module '*.css';
declare module '*.scss';
declare module '*.yaml?raw' {
  const text: string;
  export default text;
}
