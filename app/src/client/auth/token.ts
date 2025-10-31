/**
 * Auth Token Helper
 * 
 * Utilitaires pour obtenir et gérer le token JWT d'authentification Wasp
 */

/**
 * Récupère le token JWT depuis le localStorage
 * Wasp stocke le token dans localStorage avec la clé 'authToken'
 */
export function getAuthToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  
  // Wasp stocke le token dans localStorage
  // La clé peut varier selon la version de Wasp
  // Essayer plusieurs clés possibles
  const possibleKeys = [
    'wasp:sessionId',  // Wasp 0.18+ utilise cette clé
    'authToken',
    'wasp-auth-token', 
    'token',
    'auth_token',
    'jwt',
    'access_token'
  ];
  
  for (const key of possibleKeys) {
    const token = localStorage.getItem(key);
    if (token) {
      console.log(`🔑 JWT Token found in localStorage key: "${key}"`);
      return token;
    }
  }
  
  // Si aucun token trouvé, logger toutes les clés disponibles
  console.warn('⚠️ No JWT token found in localStorage');
  console.log('Available localStorage keys:', Object.keys(localStorage));
  
  return null;
}

/**
 * Vérifie si l'utilisateur est authentifié (a un token valide)
 */
export function isAuthenticated(): boolean {
  return getAuthToken() !== null;
}

/**
 * Crée les headers d'authentification pour les requêtes API
 */
export function getAuthHeaders(): Record<string, string> {
  const token = getAuthToken();
  
  if (!token) {
    return {};
  }
  
  return {
    'Authorization': `Bearer ${token}`,
  };
}
