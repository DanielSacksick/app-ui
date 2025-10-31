/**
 * Configuration pour l'agent IA
 * Compatible avec l'environnement Wasp côté client
 */

// Configuration par défaut pour l'agent
export const AGENT_CONFIG = {
  // URL de l'agent - peut être configurée via les variables d'environnement Wasp
  API_URL: 'http://localhost:8003',
  
  // Timeout pour les requêtes SSE
  SSE_TIMEOUT: 30000,
  
  // Retry configuration
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000,
} as const;

// Fonction pour obtenir l'URL de l'agent avec fallback
export function getAgentApiUrl(): string {
  // En production, cette valeur pourrait venir d'une variable d'environnement Wasp
  // ou être configurée via le build process
  return AGENT_CONFIG.API_URL;
}

// Types pour la configuration
export type AgentConfig = typeof AGENT_CONFIG;
