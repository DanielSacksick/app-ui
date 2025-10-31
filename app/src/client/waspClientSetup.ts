/**
 * Wasp Client Setup - Wasp 0.18+ gère automatiquement l'API URL via REACT_APP_API_URL
 * 
 * Ce fichier est requis par main.wasp mais Wasp 0.18 n'a plus besoin de configuration manuelle.
 * L'API URL est automatiquement lue depuis .env.client (REACT_APP_API_URL)
 */

export default async function setup() {
  // Wasp 0.18+ gère automatiquement la configuration
  // Pas besoin de setup manuel
  console.log('✅ Wasp Client Setup: Using automatic configuration from REACT_APP_API_URL');
}
