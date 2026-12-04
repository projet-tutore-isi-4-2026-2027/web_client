/**
 * Dev proxy of `ng serve`: /api -> the gateway on http://localhost:8080.
 * The gateway only allows its production origin in CORS, so the Origin header of the browser
 * (http://localhost:4200) is removed: seen from the gateway, the call is then same-origin.
 */
export default {
  '/api': {
    target: 'http://localhost:8080',
    secure: false,
    changeOrigin: true,
    configure: (proxy) => {
      proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'));
    },
  },
};
