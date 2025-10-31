/**
 * Configuration Module - Exports centralisés
 * 
 * Ce fichier centralise tous les exports de configuration
 * pour faciliter les imports dans l'application.
 * 
 * @module config
 */

// Design Tokens
export * from './designTokens';
export * from './agentStepTokens';
export * from './connectorStyles';
export * from './statusUpdateStyles';

// Agent Configuration
export * from './agent';

// Re-export des tokens groupés pour faciliter l'import
export { designTokens as tokens } from './designTokens';
export { agentStepTokens as stepTokens } from './agentStepTokens';
export { connectorStyles } from './connectorStyles';
export { statusUpdateStyles } from './statusUpdateStyles';
