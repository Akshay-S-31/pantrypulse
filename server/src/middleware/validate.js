import { ApiError } from '../utils/ApiError.js';

// Checks req.body or req.query against a zod schema and replaces it with the parsed result,
// so controllers only see known, correctly typed fields.
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      throw new ApiError(400, 'Validation failed', details);
    }
    req[source] = result.data;
    next();
  };
}
