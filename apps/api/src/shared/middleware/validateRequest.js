export function validateRequest(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      return res.status(400).json({
        message: details[0]?.message || 'Validation failed',
        errors: details,
      });
    }
    req[source] = result.data;
    return next();
  };
}