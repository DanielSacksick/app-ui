#!/bin/bash
# Script pour tester le JWT token avec l'agent

echo "🔍 Test JWT Token avec l'Agent"
echo "================================"
echo ""

# Instructions pour récupérer le token
echo "📋 ÉTAPE 1: Récupérer le token depuis le navigateur"
echo ""
echo "Dans la console du navigateur (F12), exécutez:"
echo "  localStorage.getItem('authToken')"
echo ""
echo "Copiez le token et collez-le ci-dessous:"
read -p "Token JWT: " TOKEN

if [ -z "$TOKEN" ]; then
    echo "❌ Aucun token fourni"
    exit 1
fi

echo ""
echo "🧪 ÉTAPE 2: Test avec l'agent"
echo ""

# Test avec l'agent
echo "Requête vers: http://localhost:8003/chat/run/stream"
echo ""

RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" \
    -X POST http://localhost:8003/chat/run/stream \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{
        "messages": [{"role": "user", "content": "Hello"}],
        "connector_id": null
    }')

HTTP_CODE=$(echo "$RESPONSE" | grep "HTTP_CODE:" | cut -d: -f2)
BODY=$(echo "$RESPONSE" | grep -v "HTTP_CODE:")

echo "Status Code: $HTTP_CODE"
echo ""
echo "Response Body:"
echo "$BODY" | head -20
echo ""

if [ "$HTTP_CODE" = "401" ]; then
    echo "❌ Erreur 401: Token invalide"
    echo ""
    echo "🔍 Analyse du token:"
    
    # Décoder le payload du JWT (partie 2)
    PAYLOAD=$(echo "$TOKEN" | cut -d. -f2)
    # Ajouter padding si nécessaire
    PADDING=$((4 - ${#PAYLOAD} % 4))
    if [ $PADDING -ne 4 ]; then
        PAYLOAD="${PAYLOAD}$(printf '=%.0s' $(seq 1 $PADDING))"
    fi
    
    echo ""
    echo "Payload décodé:"
    echo "$PAYLOAD" | base64 -d 2>/dev/null | python3 -m json.tool 2>/dev/null || echo "Erreur de décodage"
    
elif [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Token valide! L'agent a accepté le token."
else
    echo "⚠️  Status inattendu: $HTTP_CODE"
fi

echo ""
echo "================================"
