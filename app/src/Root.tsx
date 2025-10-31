import App from './client/App'

/**
 * Root Component - Wasp 0.18+
 * 
 * Wasp 0.18 gère automatiquement l'API URL via REACT_APP_API_URL dans .env.client
 * Pas besoin de configuration manuelle de window.__wasp
 */
export default function Root() {
  return <App />;
}
