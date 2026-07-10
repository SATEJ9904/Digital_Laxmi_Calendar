// Shared helper-text formatter, consumed via TextField's own `helperText` prop so
// MUI keeps the aria-describedby wiring between the input and its message intact.
// Kept as a tiny reusable unit rather than duplicating the same fallback in every field.
export default function validationMessage(error) {
  return error?.message || ' ';
}
