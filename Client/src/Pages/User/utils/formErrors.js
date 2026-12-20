/**
 * Shows the server's field errors under their fields and focuses the first.
 * Returns false when there are none, so the caller can show error.message.
 */
export const showFieldErrors = (error, setError, fields) => {
  const invalid = fields.filter((field) => error.errors?.[field]);
  invalid.forEach((field, index) =>
    setError(
      field,
      { type: "server", message: error.errors[field] },
      { shouldFocus: index === 0 },
    ),
  );
  return invalid.length > 0;
};
