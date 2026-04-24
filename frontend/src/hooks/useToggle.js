/**
 * useToggle Hook
 * Simple boolean state toggle
 */

import { useState, useCallback } from 'react';

/**
 * useToggle hook
 * @param {boolean} initialValue - Initial value
 * @returns {[boolean, Function, Function, Function]} - [value, toggle, setTrue, setFalse]
 */
const useToggle = (initialValue = false) => {
  const [value, setValue] = useState(initialValue);

  const toggle = useCallback(() => {
    setValue((prev) => !prev);
  }, []);

  const setTrue = useCallback(() => {
    setValue(true);
  }, []);

  const setFalse = useCallback(() => {
    setValue(false);
  }, []);

  return [value, toggle, setTrue, setFalse];
};

export default useToggle;
