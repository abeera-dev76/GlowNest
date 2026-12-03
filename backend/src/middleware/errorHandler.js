export function notFoundHandler(req, res) {
  res.status(404).json({ error: 'Endpoint not found.' });
}

export function errorHandler(err, req, res, _next) {
  if (err?.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid resource identifier.' });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ error: 'A record with this unique value already exists.' });
  }
  if (err?.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  const status = err?.statusCode || 500;
  const message =
    status === 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error.'
      : err?.message || 'Internal server error.';

  return res.status(status).json({ error: message });
}
