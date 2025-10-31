#!/bin/bash

# =============================================================================
# DIAGNOSTIC COMPLET - Data Analyst Copilot SaaS
# =============================================================================
# Batterie de tests reproductibles pour diagnostiquer les problèmes récurrents
# Usage: ./scripts/diagnostic.sh [--fix] [--verbose]
# =============================================================================

set -e

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Options
FIX_MODE=false
VERBOSE=false
LOG_FILE="/tmp/diagnostic-$(date +%Y%m%d-%H%M%S).log"

# Parse arguments
for arg in "$@"; do
    case $arg in
        --fix)
            FIX_MODE=true
            shift
            ;;
        --verbose)
            VERBOSE=true
            shift
            ;;
        *)
            ;;
    esac
done

# Logging function
log() {
    local level=$1
    shift
    local message="$@"
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    
    case $level in
        "INFO")
            echo -e "${BLUE}[INFO]${NC} $message"
            ;;
        "SUCCESS")
            echo -e "${GREEN}[SUCCESS]${NC} $message"
            ;;
        "WARNING")
            echo -e "${YELLOW}[WARNING]${NC} $message"
            ;;
        "ERROR")
            echo -e "${RED}[ERROR]${NC} $message"
            ;;
        "DEBUG")
            if [ "$VERBOSE" = true ]; then
                echo -e "${PURPLE}[DEBUG]${NC} $message"
            fi
            ;;
    esac
    
    echo "[$timestamp] [$level] $message" >> "$LOG_FILE"
}

# Test functions
test_ports() {
    log "INFO" "🔍 TEST 1: Vérification des ports critiques"
    
    local ports=(3000 3001 8003 5435)
    local port_status=()
    
    for port in "${ports[@]}"; do
        if lsof -i :$port >/dev/null 2>&1; then
            local process=$(lsof -i :$port | tail -n +2 | head -1 | awk '{print $1 " (PID " $2 ")"}')
            log "SUCCESS" "Port $port: OCCUPÉ par $process"
            port_status+=("$port:OCCUPIED:$process")
        else
            log "WARNING" "Port $port: LIBRE"
            port_status+=("$port:FREE:")
        fi
    done
    
    # Vérification de la cohérence des ports
    local frontend_running=false
    local backend_running=false
    
    if lsof -i :3000 >/dev/null 2>&1; then
        frontend_running=true
    fi
    
    if lsof -i :3001 >/dev/null 2>&1; then
        backend_running=true
    fi
    
    if [ "$frontend_running" = true ] && [ "$backend_running" = true ]; then
        log "SUCCESS" "Configuration ports 3000/3001: COHÉRENTE"
    elif [ "$frontend_running" = false ] && [ "$backend_running" = false ]; then
        log "WARNING" "Aucun service Wasp en cours d'exécution"
    else
        log "ERROR" "Configuration ports INCOHÉRENTE (un seul service actif)"
        if [ "$FIX_MODE" = true ]; then
            log "INFO" "Mode fix activé: Nettoyage des ports..."
            make ports-clean
        fi
    fi
    
    echo "${port_status[@]}" > /tmp/port_status.txt
}

test_database() {
    log "INFO" "🗄️  TEST 2: Vérification PostgreSQL"
    
    # Test connexion PostgreSQL locale
    local pg_ports=(5435 5434 5432)
    local pg_found=false
    
    for port in "${pg_ports[@]}"; do
        if nc -z localhost $port 2>/dev/null; then
            log "SUCCESS" "PostgreSQL trouvé sur port $port"
            pg_found=true
            
            # Test de connexion avec les credentials
            if PGPASSWORD=password123 psql -h localhost -p $port -U testUser -d testDb -c "SELECT 1;" >/dev/null 2>&1; then
                log "SUCCESS" "Connexion PostgreSQL: OK"
            else
                log "WARNING" "PostgreSQL accessible mais credentials invalides"
            fi
            break
        fi
    done
    
    if [ "$pg_found" = false ]; then
        log "ERROR" "PostgreSQL: INACCESSIBLE sur tous les ports testés"
        if [ "$FIX_MODE" = true ]; then
            log "INFO" "Mode fix activé: Démarrage PostgreSQL..."
            cd ../app-v4 && make postgres-up
        fi
    fi
    
    # Test conteneurs Docker PostgreSQL
    local docker_pg=$(docker ps --format "table {{.Names}}\t{{.Ports}}" | grep postgres || true)
    if [ -n "$docker_pg" ]; then
        log "INFO" "Conteneurs PostgreSQL Docker:"
        echo "$docker_pg" | while read line; do
            log "DEBUG" "  $line"
        done
    else
        log "WARNING" "Aucun conteneur PostgreSQL Docker trouvé"
    fi
}

test_wasp_config() {
    log "INFO" "🔧 TEST 3: Vérification configuration Wasp"
    
    # Vérification des fichiers de configuration
    local config_files=(".env.server" ".env.client" "app/main.wasp")
    
    for file in "${config_files[@]}"; do
        if [ -f "$file" ]; then
            log "SUCCESS" "Fichier de config: $file EXISTS"
            
            if [ "$file" = ".env.server" ]; then
                # Vérification des variables critiques
                local vars=("DATABASE_URL" "JWT_SECRET")
                for var in "${vars[@]}"; do
                    if grep -q "^$var=" "$file" 2>/dev/null; then
                        log "SUCCESS" "Variable $var: DÉFINIE"
                    else
                        log "ERROR" "Variable $var: MANQUANTE dans $file"
                    fi
                done
            fi
        else
            log "ERROR" "Fichier de config: $file MANQUANT"
        fi
    done
    
    # Vérification de la version Wasp
    if command -v wasp >/dev/null 2>&1; then
        local wasp_version=$(wasp version 2>/dev/null || echo "unknown")
        log "SUCCESS" "Wasp version: $wasp_version"
    else
        log "ERROR" "Wasp CLI: NON INSTALLÉ"
    fi
}

test_agent_connectivity() {
    log "INFO" "🤖 TEST 4: Vérification Agent IA"
    
    # Test de l'endpoint de santé de l'agent
    if curl -s -f http://localhost:8003/health >/dev/null 2>&1; then
        log "SUCCESS" "Agent API: ACCESSIBLE sur port 8003"
        
        # Test de l'endpoint de chat
        local chat_test=$(curl -s -X POST http://localhost:8003/api/chat \
            -H "Content-Type: application/json" \
            -d '{"message":"test","tools":[],"stream":false}' \
            --max-time 5 || echo "FAILED")
        
        if [ "$chat_test" != "FAILED" ]; then
            log "SUCCESS" "Agent Chat API: FONCTIONNEL"
        else
            log "WARNING" "Agent Chat API: TIMEOUT ou ERREUR"
        fi
    else
        log "ERROR" "Agent API: INACCESSIBLE sur port 8003"
        if [ "$FIX_MODE" = true ]; then
            log "INFO" "Mode fix activé: Redémarrage de l'agent..."
            cd ../app-v4 && make restart-api
        fi
    fi
}

test_frontend_accessibility() {
    log "INFO" "🌐 TEST 5: Vérification accessibilité Frontend"
    
    local urls=("http://localhost:3000" "http://localhost:3000/login" "http://localhost:3000/insights")
    
    for url in "${urls[@]}"; do
        local status_code=$(curl -s -o /dev/null -w "%{http_code}" "$url" --max-time 5 || echo "000")
        
        case $status_code in
            200)
                log "SUCCESS" "$url: ACCESSIBLE (200 OK)"
                ;;
            302|301)
                log "SUCCESS" "$url: REDIRECTION ($status_code)"
                ;;
            404)
                log "WARNING" "$url: PAGE NON TROUVÉE (404)"
                ;;
            500)
                log "ERROR" "$url: ERREUR SERVEUR (500)"
                ;;
            000)
                log "ERROR" "$url: INACCESSIBLE (timeout/connexion refusée)"
                ;;
            *)
                log "WARNING" "$url: STATUS INATTENDU ($status_code)"
                ;;
        esac
    done
}

test_authentication() {
    log "INFO" "🔐 TEST 6: Vérification système d'authentification"
    
    # Test de l'endpoint de login
    local login_response=$(curl -s -X POST http://localhost:3001/auth/login \
        -H "Content-Type: application/json" \
        -d '{"email":"admin@test.com","password":"password123"}' \
        --max-time 10 || echo "FAILED")
    
    if [ "$login_response" != "FAILED" ]; then
        if echo "$login_response" | grep -q "token\|sessionId\|success" 2>/dev/null; then
            log "SUCCESS" "Authentification: FONCTIONNELLE"
        else
            log "WARNING" "Authentification: Réponse inattendue"
            log "DEBUG" "Réponse login: $login_response"
        fi
    else
        log "ERROR" "Authentification: INACCESSIBLE"
    fi
    
    # Vérification de l'utilisateur de test dans la DB
    if PGPASSWORD=password123 psql -h localhost -p 5435 -U testUser -d testDb \
        -c "SELECT email FROM \"User\" WHERE email='admin@test.com';" 2>/dev/null | grep -q "admin@test.com"; then
        log "SUCCESS" "Utilisateur de test: EXISTS en base"
    else
        log "WARNING" "Utilisateur de test: INTROUVABLE en base"
    fi
}

test_cors_configuration() {
    log "INFO" "🌍 TEST 7: Vérification configuration CORS"
    
    # Test CORS depuis le frontend vers l'agent
    local cors_test=$(curl -s -H "Origin: http://localhost:3000" \
        -H "Access-Control-Request-Method: POST" \
        -H "Access-Control-Request-Headers: Content-Type" \
        -X OPTIONS http://localhost:8003/api/chat \
        --max-time 5 || echo "FAILED")
    
    if [ "$cors_test" != "FAILED" ]; then
        if echo "$cors_test" | grep -q "Access-Control-Allow-Origin" 2>/dev/null; then
            log "SUCCESS" "CORS: CONFIGURÉ correctement"
        else
            log "WARNING" "CORS: Configuration incomplète"
        fi
    else
        log "ERROR" "CORS: TEST ÉCHOUÉ"
    fi
}

generate_report() {
    log "INFO" "📊 Génération du rapport de diagnostic"
    
    local report_file="/tmp/diagnostic-report-$(date +%Y%m%d-%H%M%S).md"
    
    cat > "$report_file" << EOF
# Rapport de Diagnostic - Data Analyst Copilot SaaS
**Date**: $(date '+%Y-%m-%d %H:%M:%S')
**Log complet**: $LOG_FILE

## Résumé des Tests

### 1. Ports Critiques
$(cat /tmp/port_status.txt 2>/dev/null || echo "Données non disponibles")

### 2. Services Essentiels
- **Frontend (3000)**: $(lsof -i :3000 >/dev/null 2>&1 && echo "✅ ACTIF" || echo "❌ INACTIF")
- **Backend (3001)**: $(lsof -i :3001 >/dev/null 2>&1 && echo "✅ ACTIF" || echo "❌ INACTIF")
- **Agent (8003)**: $(lsof -i :8003 >/dev/null 2>&1 && echo "✅ ACTIF" || echo "❌ INACTIF")
- **PostgreSQL (5435)**: $(nc -z localhost 5435 2>/dev/null && echo "✅ ACTIF" || echo "❌ INACTIF")

### 3. Configuration
- **Wasp CLI**: $(command -v wasp >/dev/null 2>&1 && echo "✅ INSTALLÉ" || echo "❌ MANQUANT")
- **Fichiers .env**: $([ -f .env.server ] && echo "✅ PRÉSENTS" || echo "❌ MANQUANTS")

### 4. Connectivité
- **Frontend accessible**: $(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 --max-time 5 | grep -q "200\|302" && echo "✅ OK" || echo "❌ KO")
- **Agent accessible**: $(curl -s -f http://localhost:8003/health >/dev/null 2>&1 && echo "✅ OK" || echo "❌ KO")

## Actions Recommandées

### Si problème de ports:
\`\`\`bash
make ports-clean
make wasp-restart
\`\`\`

### Si problème de base de données:
\`\`\`bash
cd ../app-v4 && make postgres-up
make db-migrate
\`\`\`

### Si problème d'agent:
\`\`\`bash
cd ../app-v4 && make restart-api
\`\`\`

### Diagnostic complet avec correction automatique:
\`\`\`bash
./scripts/diagnostic.sh --fix --verbose
\`\`\`

EOF

    log "SUCCESS" "Rapport généré: $report_file"
    echo "$report_file"
}

# =============================================================================
# EXÉCUTION PRINCIPALE
# =============================================================================

main() {
    echo -e "${CYAN}"
    echo "============================================================================="
    echo "🔍 DIAGNOSTIC COMPLET - Data Analyst Copilot SaaS"
    echo "============================================================================="
    echo -e "${NC}"
    
    log "INFO" "Démarrage du diagnostic complet..."
    log "INFO" "Log détaillé: $LOG_FILE"
    
    if [ "$FIX_MODE" = true ]; then
        log "INFO" "Mode correction automatique: ACTIVÉ"
    fi
    
    if [ "$VERBOSE" = true ]; then
        log "INFO" "Mode verbose: ACTIVÉ"
    fi
    
    echo
    
    # Exécution des tests
    test_ports
    echo
    test_database
    echo
    test_wasp_config
    echo
    test_agent_connectivity
    echo
    test_frontend_accessibility
    echo
    test_authentication
    echo
    test_cors_configuration
    echo
    
    # Génération du rapport
    local report_file=$(generate_report)
    
    echo -e "${CYAN}"
    echo "============================================================================="
    echo "✅ DIAGNOSTIC TERMINÉ"
    echo "============================================================================="
    echo -e "${NC}"
    
    log "SUCCESS" "Diagnostic terminé avec succès"
    log "INFO" "Rapport disponible: $report_file"
    log "INFO" "Log détaillé: $LOG_FILE"
    
    echo
    echo -e "${YELLOW}📋 Fichiers générés:${NC}"
    echo "  - Rapport: $report_file"
    echo "  - Log: $LOG_FILE"
    echo
    echo -e "${BLUE}💡 Usage:${NC}"
    echo "  - Diagnostic seul: ./scripts/diagnostic.sh"
    echo "  - Avec correction: ./scripts/diagnostic.sh --fix"
    echo "  - Mode verbose: ./scripts/diagnostic.sh --verbose"
}

# Exécution
main "$@"
