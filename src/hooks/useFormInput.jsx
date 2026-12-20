import { useState } from 'react';

export function useFormInput(initialValue = '') {
  const [value, setValue] = useState(initialValue);

  // Keep the input controlled so the hook can also reset it reliably.
  const handleChange = (event) => {
    setValue(event.target.value);
  };

  // Restore the original value, including non-empty defaults used by edit forms.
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