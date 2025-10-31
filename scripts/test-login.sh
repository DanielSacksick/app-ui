#!/bin/bash

# =============================================================================
# TEST DE CONNEXION - Data Analyst Copilot SaaS
# =============================================================================
# Script pour tester le processus de connexion complet et identifier les blocages
# Usage: ./scripts/test-login.sh [--verbose]
# =============================================================================

set -e

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Options
VERBOSE=false
COOKIE_JAR="/tmp/test-login-cookies.txt"
LOG_FILE="/tmp/test-login-$(date +%Y%m%d-%H%M%S).log"

# Parse arguments
for arg in "$@"; do
    case $arg in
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
    esac
    
    echo "[$timestamp] [$level] $message" >> "$LOG_FILE"
}

# Nettoyage des cookies précédents
cleanup() {
    rm -f "$COOKIE_JAR"
}

# Test de la page de login
test_login_page() {
    log "INFO" "🔍 TEST 1: Accès à la page de login"
    
    local response=$(curl -s -w "%{http_code}" -o /tmp/login_page.html http://localhost:3000/login --max-time 10)
    
    if [ "$response" = "200" ]; then
        log "SUCCESS" "Page de login accessible (200 OK)"
        
        # Vérifier la présence du formulaire de login
        if grep -q "email\|password\|login" /tmp/login_page.html 2>/dev/null; then
            log "SUCCESS" "Formulaire de login détecté dans la page"
        else
            log "WARNING" "Formulaire de login non détecté dans la page"
        fi
    else
        log "ERROR" "Page de login inaccessible (Status: $response)"
        return 1
    fi
}

# Test de soumission du formulaire de login
test_login_submission() {
    log "INFO" "🔐 TEST 2: Soumission du formulaire de login"
    
    # Récupérer d'abord la page de login pour obtenir les tokens CSRF éventuels
    curl -s -c "$COOKIE_JAR" http://localhost:3000/login > /tmp/login_form.html
    
    # Extraire le token CSRF s'il existe
    local csrf_token=""
    if grep -q "csrf\|_token" /tmp/login_form.html 2>/dev/null; then
        csrf_token=$(grep -o 'name="[^"]*token[^"]*" value="[^"]*"' /tmp/login_form.html | head -1 | sed 's/.*value="\([^"]*\)".*/\1/' || echo "")
        if [ -n "$csrf_token" ]; then
            log "INFO" "Token CSRF détecté: ${csrf_token:0:20}..."
        fi
    fi
    
    # Tenter la connexion via POST
    local login_data='{"email":"admin@test.com","password":"password123"}'
    if [ -n "$csrf_token" ]; then
        login_data='{"email":"admin@test.com","password":"password123","_token":"'$csrf_token'"}'
    fi
    
    log "INFO" "Tentative de connexion avec admin@test.com..."
    
    local response=$(curl -s -w "%{http_code}" \
        -b "$COOKIE_JAR" -c "$COOKIE_JAR" \
        -X POST \
        -H "Content-Type: application/json" \
        -H "Accept: application/json" \
        -H "X-Requested-With: XMLHttpRequest" \
        -d "$login_data" \
        -o /tmp/login_response.json \
        http://localhost:3000/auth/email/login \
        --max-time 15)
    
    log "INFO" "Réponse du serveur: $response"
    
    if [ "$VERBOSE" = true ]; then
        log "INFO" "Contenu de la réponse:"
        cat /tmp/login_response.json | head -10
    fi
    
    case $response in
        200|201)
            log "SUCCESS" "Connexion réussie (Status: $response)"
            return 0
            ;;
        302|301)
            log "SUCCESS" "Redirection après connexion (Status: $response)"
            return 0
            ;;
        400)
            log "ERROR" "Données de connexion invalides (400 Bad Request)"
            ;;
        401)
            log "ERROR" "Authentification échouée (401 Unauthorized)"
            ;;
        404)
            log "ERROR" "Endpoint de connexion non trouvé (404 Not Found)"
            ;;
        422)
            log "ERROR" "Données de validation échouées (422 Unprocessable Entity)"
            ;;
        500)
            log "ERROR" "Erreur serveur interne (500 Internal Server Error)"
            ;;
        *)
            log "ERROR" "Réponse inattendue (Status: $response)"
            ;;
    esac
    
    return 1
}

# Test d'accès à la page protégée après connexion
test_protected_page_access() {
    log "INFO" "🛡️  TEST 3: Accès à la page protégée /insights"
    
    local response=$(curl -s -w "%{http_code}" \
        -b "$COOKIE_JAR" \
        -H "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8" \
        -o /tmp/insights_page.html \
        http://localhost:3000/insights \
        --max-time 10)
    
    case $response in
        200)
            log "SUCCESS" "Page /insights accessible (200 OK)"
            
            # Vérifier si on est bien connecté (pas de redirection vers login)
            if grep -q "login\|sign.in\|authentication" /tmp/insights_page.html 2>/dev/null; then
                log "WARNING" "Page semble contenir des éléments de connexion"
            else
                log "SUCCESS" "Utilisateur semble bien connecté"
            fi
            
            # Vérifier la présence du contenu attendu
            if grep -q "insights\|dashboard\|chat\|analyst" /tmp/insights_page.html 2>/dev/null; then
                log "SUCCESS" "Contenu de la page insights détecté"
            else
                log "WARNING" "Contenu de la page insights non détecté"
            fi
            ;;
        302|301)
            log "WARNING" "Redirection depuis /insights (Status: $response) - Vérifiez l'authentification"
            ;;
        401)
            log "ERROR" "Accès non autorisé à /insights (401 Unauthorized)"
            ;;
        403)
            log "ERROR" "Accès interdit à /insights (403 Forbidden)"
            ;;
        *)
            log "ERROR" "Erreur d'accès à /insights (Status: $response)"
            ;;
    esac
}

# Test des endpoints API
test_api_endpoints() {
    log "INFO" "🔌 TEST 4: Test des endpoints API"
    
    # Test de l'endpoint de chat
    local chat_response=$(curl -s -w "%{http_code}" \
        -b "$COOKIE_JAR" \
        -X POST \
        -H "Content-Type: application/json" \
        -d '{"message":"test connection","tools":[],"stream":false}' \
        -o /tmp/chat_response.json \
        http://localhost:3000/api/chat \
        --max-time 10)
    
    case $chat_response in
        200|201)
            log "SUCCESS" "API Chat accessible (Status: $chat_response)"
            ;;
        401)
            log "WARNING" "API Chat nécessite une authentification (401)"
            ;;
        404)
            log "ERROR" "API Chat non trouvée (404)"
            ;;
        *)
            log "WARNING" "API Chat réponse inattendue (Status: $chat_response)"
            ;;
    esac
    
    # Test de l'endpoint de test des connecteurs
    local connector_response=$(curl -s -w "%{http_code}" \
        -b "$COOKIE_JAR" \
        -X POST \
        -H "Content-Type: application/json" \
        -d '{"host":"localhost","port":5435,"database":"test","username":"test","password":"test"}' \
        -o /tmp/connector_response.json \
        http://localhost:3000/api/connectors/test \
        --max-time 10)
    
    case $connector_response in
        200|201)
            log "SUCCESS" "API Connectors accessible (Status: $connector_response)"
            ;;
        401)
            log "WARNING" "API Connectors nécessite une authentification (401)"
            ;;
        404)
            log "ERROR" "API Connectors non trouvée (404)"
            ;;
        *)
            log "WARNING" "API Connectors réponse inattendue (Status: $connector_response)"
            ;;
    esac
}

# Test de la session et des cookies
test_session_persistence() {
    log "INFO" "🍪 TEST 5: Test de la persistance de session"
    
    if [ -f "$COOKIE_JAR" ]; then
        local cookie_count=$(wc -l < "$COOKIE_JAR" 2>/dev/null || echo "0")
        log "INFO" "Nombre de cookies stockés: $cookie_count"
        
        if [ "$VERBOSE" = true ]; then
            log "INFO" "Contenu des cookies:"
            cat "$COOKIE_JAR" | grep -v "^#" | head -5
        fi
        
        # Test d'une nouvelle requête avec les cookies existants
        local session_test=$(curl -s -w "%{http_code}" \
            -b "$COOKIE_JAR" \
            -o /dev/null \
            http://localhost:3000/insights \
            --max-time 5)
        
        if [ "$session_test" = "200" ]; then
            log "SUCCESS" "Session persistante fonctionnelle"
        else
            log "WARNING" "Problème de persistance de session (Status: $session_test)"
        fi
    else
        log "WARNING" "Aucun cookie de session trouvé"
    fi
}

# Analyse des logs du navigateur (simulation)
analyze_browser_behavior() {
    log "INFO" "🌐 TEST 6: Analyse du comportement navigateur"
    
    # Simuler les requêtes qu'un navigateur ferait
    log "INFO" "Simulation du chargement complet de la page..."
    
    # 1. Requête principale
    curl -s -b "$COOKIE_JAR" -c "$COOKIE_JAR" \
        -H "User-Agent: Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36" \
        -H "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8" \
        -H "Accept-Language: en-US,en;q=0.5" \
        -H "Accept-Encoding: gzip, deflate" \
        -H "Connection: keep-alive" \
        -H "Upgrade-Insecure-Requests: 1" \
        http://localhost:3000/insights > /tmp/full_page.html
    
    # 2. Vérifier les ressources statiques
    local static_resources=$(grep -o 'src="[^"]*"' /tmp/full_page.html | head -5 || echo "")
    if [ -n "$static_resources" ]; then
        log "SUCCESS" "Ressources statiques détectées dans la page"
    else
        log "WARNING" "Aucune ressource statique détectée"
    fi
    
    # 3. Vérifier les scripts JavaScript
    local js_scripts=$(grep -o 'script.*src="[^"]*"' /tmp/full_page.html | wc -l || echo "0")
    log "INFO" "Scripts JavaScript détectés: $js_scripts"
    
    # 4. Vérifier la présence d'erreurs JavaScript (simulation)
    if grep -q "error\|Error\|ERROR" /tmp/full_page.html 2>/dev/null; then
        log "WARNING" "Erreurs potentielles détectées dans la page"
    else
        log "SUCCESS" "Aucune erreur évidente dans la page"
    fi
}

# Génération du rapport final
generate_login_report() {
    log "INFO" "📊 Génération du rapport de test de connexion"
    
    local report_file="/tmp/login-test-report-$(date +%Y%m%d-%H%M%S).md"
    
    cat > "$report_file" << EOF
# Rapport de Test de Connexion - Data Analyst Copilot SaaS
**Date**: $(date '+%Y-%m-%d %H:%M:%S')
**Log complet**: $LOG_FILE

## Résumé des Tests de Connexion

### 1. Accès aux Pages
- **Page Login**: $(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/login --max-time 5)
- **Page Insights**: $(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/insights --max-time 5)

### 2. Authentification
- **Utilisateur Test**: admin@test.com
- **Status en Base**: $(PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db -t -c "SELECT CASE WHEN EXISTS (SELECT 1 FROM \"User\" WHERE email='admin@test.com') THEN 'EXISTS' ELSE 'NOT_FOUND' END;" 2>/dev/null | tr -d ' ' || echo "DB_ERROR")
- **Email Vérifié**: $(PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db -t -c "SELECT ai.\"providerData\"::json->>'isEmailVerified' FROM \"User\" u JOIN \"Auth\" a ON u.id = a.\"userId\" JOIN \"AuthIdentity\" ai ON a.id = ai.\"authId\" WHERE u.email = 'admin@test.com';" 2>/dev/null | tr -d ' ' || echo "UNKNOWN")

### 3. Services Backend
- **Frontend (3000)**: $(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 --max-time 3)
- **Backend (3001)**: $(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001 --max-time 3)
- **Agent (8003)**: $(curl -s -o /dev/null -w "%{http_code}" http://localhost:8003/health --max-time 3)

### 4. Base de Données
- **PostgreSQL**: $(nc -z localhost 5435 2>/dev/null && echo "ACCESSIBLE" || echo "INACCESSIBLE")
- **Connexion DB**: $(PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db -c "SELECT 1;" >/dev/null 2>&1 && echo "OK" || echo "FAILED")

## Fichiers Générés
- **Cookies**: $COOKIE_JAR
- **Page Login**: /tmp/login_page.html
- **Page Insights**: /tmp/insights_page.html
- **Réponses API**: /tmp/*_response.json

## Actions de Debug Recommandées

### Si la page de login ne fonctionne pas:
\`\`\`bash
# Vérifier les logs Wasp
make logs-show

# Redémarrer les services
make ports-clean
make wasp-restart
\`\`\`

### Si l'authentification échoue:
\`\`\`bash
# Vérifier l'utilisateur en base
PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db -c "SELECT * FROM \"User\" WHERE email='admin@test.com';"

# Recréer l'utilisateur si nécessaire
make db-seed
\`\`\`

### Si la page /insights ne charge pas:
\`\`\`bash
# Tester l'agent directement
curl http://localhost:8003/health

# Vérifier les APIs
curl -X POST http://localhost:3000/api/chat -H "Content-Type: application/json" -d '{"message":"test"}'
\`\`\`

### Test complet avec correction:
\`\`\`bash
./scripts/diagnostic.sh --fix --verbose
./scripts/test-login.sh --verbose
\`\`\`

EOF

    log "SUCCESS" "Rapport généré: $report_file"
    echo "$report_file"
}

# =============================================================================
# EXÉCUTION PRINCIPALE
# =============================================================================

main() {
    echo -e "${BLUE}"
    echo "============================================================================="
    echo "🔐 TEST DE CONNEXION COMPLET - Data Analyst Copilot SaaS"
    echo "============================================================================="
    echo -e "${NC}"
    
    log "INFO" "Démarrage du test de connexion complet..."
    log "INFO" "Log détaillé: $LOG_FILE"
    
    if [ "$VERBOSE" = true ]; then
        log "INFO" "Mode verbose: ACTIVÉ"
    fi
    
    # Nettoyage initial
    cleanup
    
    echo
    
    # Exécution des tests
    test_login_page
    echo
    test_login_submission
    echo
    test_protected_page_access
    echo
    test_api_endpoints
    echo
    test_session_persistence
    echo
    analyze_browser_behavior
    echo
    
    # Génération du rapport
    local report_file=$(generate_login_report)
    
    echo -e "${BLUE}"
    echo "============================================================================="
    echo "✅ TEST DE CONNEXION TERMINÉ"
    echo "============================================================================="
    echo -e "${NC}"
    
    log "SUCCESS" "Test de connexion terminé"
    log "INFO" "Rapport disponible: $report_file"
    log "INFO" "Log détaillé: $LOG_FILE"
    
    echo
    echo -e "${YELLOW}📋 Fichiers générés:${NC}"
    echo "  - Rapport: $report_file"
    echo "  - Log: $LOG_FILE"
    echo "  - Cookies: $COOKIE_JAR"
    echo
    echo -e "${BLUE}💡 Usage:${NC}"
    echo "  - Test simple: ./scripts/test-login.sh"
    echo "  - Mode verbose: ./scripts/test-login.sh --verbose"
    
    # Nettoyage final
    cleanup
}

# Exécution
main "$@"
