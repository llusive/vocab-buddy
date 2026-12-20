import { useState } from 'react';

export function useFormInput(initialValue = '') {
  const [value, setValue] = useState(initialValue);

  // Keep the input controlled by storing its current value
  const handleChange = (event) => {
    setValue(event.target.value);
  };

  // Restore the original value instead of always resetting to an empty string
  const reset = () => {
    setValue(initialValue);
  };

  return [
    {
      value,
      onChange: handleChange
    },
    reset
  ];
}