export const DEVELOPMENT_SECRET = 'unilib_jwt_development_secret_key_change_in_production';

export function parseCorsOrigins(value) {
  const origins = [...new Set(value.split(',').map(origin => origin.trim()).filter(Boolean))];
  if (!origins.length) throw new Error('CORS_ORIGIN must contain at least one explicit origin');
  for (const origin of origins) {
    const url = new URL(origin);
    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== origin) {
      throw new Error('CORS_ORIGIN must contain exact HTTP(S) origins without paths or wildcards');
    }
  }
  return origins;
}

export function validateProductionConfig(env) {
  if (env.NODE_ENV !== 'production') return;
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL is required in production');
  if (env.JWT_SECRET.length < 32 || env.JWT_SECRET === DEVELOPMENT_SECRET) {
    throw new Error('A non-default JWT_SECRET of at least 32 characters is required in production');
  }
  if (!parseCorsOrigins(env.CORS_ORIGIN).every(origin => origin.startsWith('https://'))) {
    throw new Error('Production CORS origins must use HTTPS');
  }
}
