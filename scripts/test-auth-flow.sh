#!/bin/bash

echo "🔐 Test du flux d'authentification complet"
echo "=========================================="
echo ""

echo "1️⃣ Test de la page de login..."
LOGIN_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/login --max-time 5)
echo "   Status: $LOGIN_STATUS"

echo ""
echo "2️⃣ Test de la page insights (sans auth)..."
INSIGHTS_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/insights --max-time 5)
echo "   Status: $INSIGHTS_STATUS"

echo ""
echo "3️⃣ Test du contenu de la page insights..."
CONTENT_CHECK=$(curl -s http://localhost:3000/insights --max-time 5 | grep -o "TEST VERSION\|Successfully logged in\|Welcome" | head -1)
if [ -n "$CONTENT_CHECK" ]; then
    echo "   ✅ Contenu détecté: $CONTENT_CHECK"
else
    echo "   ❌ Contenu non détecté"
fi

echo ""
echo "4️⃣ Instructions pour test manuel:"
echo "   1. Ouvrez http://localhost:3000/login"
echo "   2. Connectez-vous avec admin@test.com / password123"
echo "   3. Vérifiez la redirection vers /insights"
echo "   4. Confirmez que la page affiche 'TEST VERSION'"

echo ""
echo "📋 Résumé:"
echo "   - Login page: $LOGIN_STATUS"
echo "   - Insights page: $INSIGHTS_STATUS"
echo "   - Content: ${CONTENT_CHECK:-"Not found"}"
