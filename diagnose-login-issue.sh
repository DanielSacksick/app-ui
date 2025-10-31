#!/bin/bash

# Script de diagnostic approfondi pour le problème de login grisé

echo "🔍 DIAGNOSTIC APPROFONDI - PROBLÈME LOGIN GRISÉ"
echo "================================================"
echo ""

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 1. Vérifier les fichiers .env
echo -e "${BLUE}1. Vérification fichiers .env${NC}"
echo "-----------------------------------"
if [ -f "app/.env.server" ]; then
    echo -e "${GREEN}✅ app/.env.server existe${NC}"
    echo "   DATABASE_URL: $(grep DATABASE_URL app/.env.server | cut -d= -f2)"
else
    echo -e "${RED}❌ app/.env.server MANQUANT${NC}"
fi

if [ -f "app/.env.client" ]; then
    echo -e "${GREEN}✅ app/.env.client existe${NC}"
    echo "   REACT_APP_API_URL: $(grep REACT_APP_API_URL app/.env.client | cut -d= -f2)"
else
    echo -e "${RED}❌ app/.env.client MANQUANT${NC}"
fi
echo ""

# 2. Vérifier les processus Wasp
echo -e "${BLUE}2. Processus Wasp actifs${NC}"
echo "-----------------------------------"
WASP_PROCESSES=$(ps aux | grep -E "wasp|vite|node.*3000|node.*3001" | grep -v grep | wc -l)
echo "Processus Wasp/Vite/Node trouvés: $WASP_PROCESSES"
if [ $WASP_PROCESSES -gt 0 ]; then
    echo -e "${GREEN}✅ Wasp semble actif${NC}"
    ps aux | grep -E "wasp|vite|node.*3000|node.*3001" | grep -v grep | awk '{print "   PID:"$2, "CMD:"$11,$12,$13}'
else
    echo -e "${RED}❌ Aucun processus Wasp détecté${NC}"
    echo -e "${YELLOW}⚠️  Exécutez: cd app && wasp start${NC}"
fi
echo ""

# 3. Test des ports
echo -e "${BLUE}3. Test des ports${NC}"
echo "-----------------------------------"
for port in 3000 3001 5435; do
    if nc -z localhost $port 2>/dev/null; then
        echo -e "${GREEN}✅ Port $port: OUVERT${NC}"
    else
        echo -e "${RED}❌ Port $port: FERMÉ${NC}"
    fi
done
echo ""

# 4. Test du HTML de la page login
echo -e "${BLUE}4. Analyse page /login${NC}"
echo "-----------------------------------"
LOGIN_HTML=$(curl -s http://localhost:3000/login 2>/dev/null)
if echo "$LOGIN_HTML" | grep -q "root"; then
    echo -e "${GREEN}✅ HTML contient div#root${NC}"
else
    echo -e "${RED}❌ HTML ne contient pas div#root${NC}"
fi

if echo "$LOGIN_HTML" | grep -q "index.tsx"; then
    echo -e "${GREEN}✅ Script React chargé (index.tsx)${NC}"
else
    echo -e "${RED}❌ Script React non trouvé${NC}"
fi

if echo "$LOGIN_HTML" | grep -q "vite"; then
    echo -e "${GREEN}✅ Vite dev server actif${NC}"
else
    echo -e "${YELLOW}⚠️  Vite dev server peut-être inactif${NC}"
fi
echo ""

# 5. Test du JavaScript principal
echo -e "${BLUE}5. Test chargement JavaScript${NC}"
echo "-----------------------------------"
JS_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/src/index.tsx 2>/dev/null)
if [ "$JS_RESPONSE" = "200" ]; then
    echo -e "${GREEN}✅ index.tsx accessible (HTTP $JS_RESPONSE)${NC}"
elif [ "$JS_RESPONSE" = "304" ]; then
    echo -e "${GREEN}✅ index.tsx en cache (HTTP $JS_RESPONSE)${NC}"
else
    echo -e "${RED}❌ index.tsx non accessible (HTTP $JS_RESPONSE)${NC}"
fi
echo ""

# 6. Test de l'API backend
echo -e "${BLUE}6. Test API Backend${NC}"
echo "-----------------------------------"
AUTH_ENDPOINT=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/auth/email/login -X POST -H "Content-Type: application/json" -d '{}' 2>/dev/null)
if [ "$AUTH_ENDPOINT" != "000" ]; then
    echo -e "${GREEN}✅ Endpoint /auth/email/login accessible (HTTP $AUTH_ENDPOINT)${NC}"
else
    echo -e "${RED}❌ Endpoint /auth/email/login non accessible${NC}"
fi
echo ""

# 7. Test credentials
echo -e "${BLUE}7. Test credentials testuser@test.com${NC}"
echo "-----------------------------------"
LOGIN_TEST=$(curl -s -X POST http://localhost:3001/auth/email/login \
    -H "Content-Type: application/json" \
    -d '{"email":"testuser@test.com","password":"password123"}' 2>/dev/null)

if echo "$LOGIN_TEST" | grep -q "sessionId"; then
    echo -e "${GREEN}✅ Login API fonctionne avec testuser@test.com${NC}"
    echo "   Session ID: $(echo $LOGIN_TEST | grep -o 'sessionId":"[^"]*' | cut -d'"' -f3)"
else
    echo -e "${RED}❌ Login échoue${NC}"
    echo "   Réponse: $LOGIN_TEST"
fi
echo ""

# 8. Vérifier la compilation Wasp
echo -e "${BLUE}8. Vérification compilation Wasp${NC}"
echo "-----------------------------------"
if [ -d "app/.wasp/out" ]; then
    echo -e "${GREEN}✅ Dossier .wasp/out existe (projet compilé)${NC}"
    WASP_OUT_SIZE=$(du -sh app/.wasp/out 2>/dev/null | cut -f1)
    echo "   Taille: $WASP_OUT_SIZE"
else
    echo -e "${RED}❌ Dossier .wasp/out manquant${NC}"
    echo -e "${YELLOW}⚠️  Exécutez: cd app && wasp start${NC}"
fi
echo ""

# DIAGNOSTIC FINAL
echo -e "${BLUE}═══════════════════════════════════════${NC}"
echo -e "${BLUE}DIAGNOSTIC FINAL${NC}"
echo -e "${BLUE}═══════════════════════════════════════${NC}"
echo ""

# Identifier le problème
ISSUE_FOUND=false

if [ ! -f "app/.env.server" ] || [ ! -f "app/.env.client" ]; then
    echo -e "${RED}🔴 PROBLÈME: Fichiers .env manquants${NC}"
    echo -e "${YELLOW}SOLUTION: make setup-env${NC}"
    ISSUE_FOUND=true
fi

if [ $WASP_PROCESSES -eq 0 ]; then
    echo -e "${RED}🔴 PROBLÈME: Wasp n'est pas démarré${NC}"
    echo -e "${YELLOW}SOLUTION: cd app && wasp start${NC}"
    ISSUE_FOUND=true
fi

if ! nc -z localhost 3000 2>/dev/null; then
    echo -e "${RED}🔴 PROBLÈME: Frontend (port 3000) non accessible${NC}"
    echo -e "${YELLOW}SOLUTION: Vérifier les logs Wasp, possiblement make ports-clean${NC}"
    ISSUE_FOUND=true
fi

if [ "$JS_RESPONSE" != "200" ] && [ "$JS_RESPONSE" != "304" ]; then
    echo -e "${RED}🔴 PROBLÈME: JavaScript React ne se charge pas${NC}"
    echo -e "${YELLOW}SOLUTION: Vérifier les logs Vite, possiblement erreur de compilation${NC}"
    ISSUE_FOUND=true
fi

if ! echo "$LOGIN_TEST" | grep -q "sessionId"; then
    echo -e "${YELLOW}⚠️  ATTENTION: API login fonctionne mais credentials invalides${NC}"
    echo -e "${YELLOW}SOLUTION: Utiliser testuser@test.com / password123${NC}"
fi

if [ "$ISSUE_FOUND" = false ]; then
    echo -e "${GREEN}✅ Tous les services semblent fonctionnels${NC}"
    echo ""
    echo -e "${YELLOW}Le problème de 'page grisée' est probablement:${NC}"
    echo "   1. Erreur JavaScript dans la console navigateur"
    echo "   2. Problème de cache navigateur"
    echo "   3. Extension navigateur qui bloque React"
    echo ""
    echo -e "${BLUE}ACTIONS À FAIRE:${NC}"
    echo "   1. Ouvrir http://localhost:3000/login dans le navigateur"
    echo "   2. Ouvrir la console (F12)"
    echo "   3. Chercher les erreurs JavaScript en rouge"
    echo "   4. Vérifier l'onglet Network pour voir si les fichiers .js se chargent"
    echo "   5. Essayer un hard refresh (Ctrl+Shift+R)"
    echo "   6. Essayer en navigation privée"
fi

echo ""
echo -e "${BLUE}═══════════════════════════════════════${NC}"
