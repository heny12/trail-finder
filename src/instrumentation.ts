/* eslint-disable @typescript-eslint/no-explicit-any */
export function register() {
  if (typeof global !== 'undefined' && typeof localStorage !== 'undefined') {
    // Node 25 compatibility: localStorage exists but might be missing methods
    if (typeof (localStorage as any).getItem === 'undefined') {
      console.log('Patching missing localStorage methods in Node environment...');
      const noop = () => null;
      (localStorage as any).getItem = noop;
      (localStorage as any).setItem = () => {};
      (localStorage as any).removeItem = () => {};
      (localStorage as any).clear = () => {};
      (localStorage as any).key = noop;
      (localStorage as any).length = 0;
    }
  }
}
