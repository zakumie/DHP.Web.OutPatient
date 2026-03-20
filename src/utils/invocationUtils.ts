export function debounce<T extends (...args: any[]) => any>(callback: T, delay: number) {
  let timeoutId: number;
  
  return (...args: Parameters<T>): Promise<ReturnType<T>> => {
    return new Promise(resolve => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      
      timeoutId = window.setTimeout(() => {
        resolve(callback(...args));
      }, delay);
    });
  };
}
