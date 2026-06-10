/**
 * Backend base URL.
 *
 * The api-gateway runs on http://localhost:9191 and routes /api/** to the
 * appropriate microservice. If you want to bypass the gateway and hit the
 * auth-service directly, point apiBaseUrl at http://localhost:8081.
 */
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:9191'
};
