export const prettifyJson = (value: any) => {
  return JSON.stringify(value, null, 2);
}