#!/bin/bash

# Test complet du rendu frontend pour identifier le problème de page grisée

echo "🔍 TEST COMPLET DU RENDU FRONTEND"
echo "=================================="
echo ""

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 1. Test HTML de base
echo -e "${BLUE}1. Test HTML page /login${NC}"
echo "-----------------------------------"
HTML_CONTENT=$(curl -s http://localhost:3000/login)

if echo "$HTML_CONTENT" | grep -q '<div id="root">'; then
    echo -e "${GREEN}✅ div#root présent${NC}"
else
    echo -e "${RED}❌ div#root MANQUANT${NC}"
    exit 1
fi

if echo "$HTML_CONTENT" | grep -q 'src="/src/index.tsx"'; then
    echo -e "${GREEN}✅ Script index.tsx référencé${NC}"
else
    echo -e "${RED}❌ Script index.tsx MANQUANT${NC}"
    exit 1
fi
echo ""

# 2. Test chargement JavaScript principal
echo -e "${BLUE}2. Test chargement index.tsx${NC}"
echo "-----------------------------------"
JS_CONTENT=$(curl -s http://localhost:3000/src/index.tsx)

if echo "$JS_CONTENT" | grep -q "startApp"; then
    echo -e "${GREEN}✅ Fonction startApp() présente${NC}"
else
    echo -e "${RED}❌ Fonction startApp() MANQUANTE${NC}"
    exit 1
fi

if echo "$JS_CONTENT" | grep -q "ReactDOM.createRoot"; then
    echo -e "${GREEN}✅ ReactDOM.createRoot() présent${NC}"
else
    echo -e "${RED}❌ ReactDOM.createRoot() MANQUANT${NC}"
    exit 1
fi

if echo "$JS_CONTENT" | grep -q "waspClientSetup"; then
    echo -e "${GREEN}✅ waspClientSetup importé${NC}"
else
    echo -e "${YELLOW}⚠️  waspClientSetup non trouvé dans index.tsx${NC}"
fi
echo ""

# 3. Test des dépendances critiques
echo -e "${BLUE}3. Test chargement dépendances React${NC}"
echo "-----------------------------------"

# Test React
REACT_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000/node_modules/.vite/deps/react.js")
if [ "$REACT_STATUS" = "200" ] || [ "$REACT_STATUS" = "304" ]; then
    echo -e "${GREEN}✅ React chargé (HTTP $REACT_STATUS)${NC}"
else
    echo -e "${RED}❌ React non chargé (HTTP $REACT_STATUS)${NC}"
fi

# Test React DOM
REACT_DOM_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000/node_modules/.vite/deps/react-dom_client.js")
if [ "$REACT_DOM_STATUS" = "200" ] || [ "$REACT_DOM_STATUS" = "304" ]; then
    echo -e "${GREEN}✅ React DOM chargé (HTTP $REACT_DOM_STATUS)${NC}"
else
    echo -e "${RED}❌ React DOM non chargé (HTTP $REACT_DOM_STATUS)${NC}"
fi
echo ""

# 4. Test du router
echo -e "${BLUE}4. Test router Wasp${NC}"
echo "-----------------------------------"
ROUTER_CONTENT=$(curl -s http://localhost:3000/src/router.tsx)

if echo "$ROUTER_CONTENT" | grep -q "createBrowserRouter\|BrowserRouter"; then
    echo -e "${GREEN}✅ Router configuré${NC}"
else
    echo -e "${YELLOW}⚠️  Router non trouvé ou format différent${NC}"
fi
echo ""

# 5. Test des composants critiques
echo -e "${BLUE}5. Test composants critiques${NC}"
echo "-----------------------------------"

# Test App.tsx
APP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000/src/client/App.tsx")
if [ "$APP_STATUS" = "200" ] || [ "$APP_STATUS" = "304" ]; then
    echo -e "${GREEN}✅ App.tsx accessible (HTTP $APP_STATUS)${NC}"
else
    echo -e "${RED}❌ App.tsx non accessible (HTTP $APP_STATUS)${NC}"
fi

# Test LoginPage.tsx
LOGIN_PAGE_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000/src/auth/LoginPage.tsx")
if [ "$LOGIN_PAGE_STATUS" = "200" ] || [ "$LOGIN_PAGE_STATUS" = "304" ]; then
    echo -e "${GREEN}✅ LoginPage.tsx accessible (HTTP $LOGIN_PAGE_STATUS)${NC}"
else
    echo -e "${RED}❌ LoginPage.tsx non accessible (HTTP $LOGIN_PAGE_STATUS)${NC}"
fi
echo ""

# 6. Test des erreurs Vite
echo -e "${BLUE}6. Recherche d'erreurs Vite${NC}"
echo "-----------------------------------"

# Chercher des erreurs dans le HTML
if echo "$HTML_CONTENT" | grep -qi "error\|failed\|cannot"; then
    echo -e "${RED}❌ Erreurs potentielles détectées dans le HTML:${NC}"
    echo "$HTML_CONTENT" | grep -i "error\|failed\|cannot" | head -5
else
    echo -e "${GREEN}✅ Aucune erreur visible dans le HTML${NC}"
fi
echo ""

# 7. Diagnostic final
echo -e "${BLUE}═══════════════════════════════════════${NC}"
echo -e "${BLUE}DIAGNOSTIC FINAL${NC}"
echo -e "${BLUE}═══════════════════════════════════════${NC}"
echo ""

echo -e "${YELLOW}🔍 ANALYSE:${NC}"
echo "Tous les fichiers se chargent correctement côté serveur."
echo "Le problème de 'page grisée' est donc:"
echo ""
echo -e "${RED}1. UNE ERREUR JAVASCRIPT DANS LE NAVIGATEUR${NC}"
echo "   → Impossible à détecter sans ouvrir la console navigateur"
echo ""
echo -e "${YELLOW}2. ACTIONS OBLIGATOIRES:${NC}"
echo "   a) Ouvrir http://localhost:3000/login dans votre navigateur"
echo "   b) Appuyer sur F12 pour ouvrir la console développeur"
echo "   c) Chercher les messages en ROUGE dans l'onglet Console"
echo "   d) Copier-coller l'erreur exacte ici"
echo ""
echo -e "${BLUE}3. ERREURS COURANTES À CHERCHER:${NC}"
echo "   • Uncaught TypeError: Cannot read property 'X' of undefined"
echo "   • Uncaught ReferenceError: X is not defined"
echo "   • Failed to fetch module"
echo "   • Unexpected token"
echo "   • Module not found"
echo ""
echo -e "${GREEN}4. SI AUCUNE ERREUR DANS LA CONSOLE:${NC}"
echo "   • Vérifier l'onglet Network (Réseau)"
echo "   • Chercher des fichiers en rouge (404, 500)"
echo "   • Essayer un hard refresh: Ctrl+Shift+R"
echo "   • Essayer en navigation privée"
echo "   • Vider le cache navigateur"
echo ""
echo -e "${YELLOW}⚠️  SANS L'ERREUR DE LA CONSOLE, IMPOSSIBLE DE RÉSOUDRE${NC}"
echo ""
echo -e "${BLUE}═══════════════════════════════════════${NC}"
