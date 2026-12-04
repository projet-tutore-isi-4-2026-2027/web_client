/**
 * Public surface of the identity context: the only file another context may import.
 * Routes are loaded lazily by app.routes.ts through identity.routes.ts.
 */
export type { AdminCredentials } from '../application/ports/admin-credentials';
