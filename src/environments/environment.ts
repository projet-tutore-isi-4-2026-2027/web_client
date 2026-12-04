/**
 * Development: the API is called through the Angular dev proxy (proxy.conf.json: /api -> http://localhost:8080),
 * because the gateway only allows its production origin in CORS.
 */
export const environment = {
  production: false,
  apiBaseUrl: '/api/v1',
};
