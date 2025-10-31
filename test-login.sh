#!/bin/bash

# Script de test complet pour diagnostiquer le problème de login
# Usage: ./test-login.sh

echo "🔍 ==== AUDIT COMPLET DU SYSTÈME D'AUTHENTIFICATION ===="
echo ""

# Couleurs pour output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Services Running
echo "📊 TEST 1: Services Status"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

curl -s http://localhost:3000 > /dev/null
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Frontend (3000): Running${NC}"
else
    echo -e "${RED}❌ Frontend (3000): Not accessible${NC}"
    exit 1
fi

curl -s http://localhost:3001 > /dev/null
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Backend (3001): Running${NC}"
else
    echo -e "${RED}❌ Backend (3001): Not accessible${NC}"
    exit 1
fi

echo ""

# Test 2: Database Connection
echo "📊 TEST 2: Database Connection"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db -c "SELECT 1" > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Database Connection: OK${NC}"

    # Count users
    USER_COUNT=$(PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db -t -c "SELECT COUNT(*) FROM \"User\"" 2>/dev/null | tr -d ' ')
    echo -e "   Users in database: ${USER_COUNT}"

    # Check admin user
    ADMIN_EXISTS=$(PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db -t -c "SELECT COUNT(*) FROM \"User\" WHERE email = 'admin@test.com'" 2>/dev/null | tr -d ' ')
    if [ "$ADMIN_EXISTS" = "1" ]; then
        echo -e "${GREEN}✅ Admin user (admin@test.com): Exists${NC}"

        # Check email verification
        EMAIL_VERIFIED=$(PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db -t -c "SELECT ai.\"providerData\"::json->>'isEmailVerified' FROM \"User\" u LEFT JOIN \"Auth\" a ON u.id = a.\"userId\" LEFT JOIN \"AuthIdentity\" ai ON a.id = ai.\"authId\" WHERE u.email = 'admin@test.com'" 2>/dev/null | tr -d ' ')
        if [ "$EMAIL_VERIFIED" = "true" ]; then
            echo -e "${GREEN}✅ Email Verification: Verified${NC}"
        else
            echo -e "${YELLOW}⚠️  Email Verification: Not verified (may cause login issues)${NC}"
        fi
    else
        echo -e "${RED}❌ Admin user (admin@test.com): Not found${NC}"
    fi
else
    echo -e "${RED}❌ Database Connection: Failed${NC}"
fi

echo ""

# Test 3: Auth API Endpoints
echo "📊 TEST 3: Auth API Endpoints"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test login endpoint exists
LOGIN_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:3001/auth/email/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test","password":"test"}')

if [ "$LOGIN_RESPONSE" != "000" ]; then
    echo -e "${GREEN}✅ Login endpoint (/auth/email/login): Accessible (Status: ${LOGIN_RESPONSE})${NC}"
else
    echo -e "${RED}❌ Login endpoint: Not accessible${NC}"
fi

echo ""

# Test 4: Attempt Real Login
echo "📊 TEST 4: Test Login Attempt"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

LOGIN_RESULT=$(curl -s -X POST http://localhost:3001/auth/email/login \
    -H "Content-Type: application/json" \
    -d '{"email":"admin@test.com","password":"password123"}' \
    -c /tmp/cookies.txt -w "\nHTTP_CODE:%{http_code}")

HTTP_CODE=$(echo "$LOGIN_RESULT" | grep "HTTP_CODE:" | cut -d: -f2)

echo "Login attempt response code: $HTTP_CODE"

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✅ Login API: Success (200)${NC}"
    echo "Response body:"
    echo "$LOGIN_RESULT" | sed '/HTTP_CODE:/d'
elif [ "$HTTP_CODE" = "401" ]; then
    echo -e "${RED}❌ Login API: Unauthorized (401) - Invalid credentials${NC}"
    echo "Response:"
    echo "$LOGIN_RESULT" | sed '/HTTP_CODE:/d'
else
    echo -e "${YELLOW}⚠️  Login API: Unexpected response ($HTTP_CODE)${NC}"
    echo "Response:"
    echo "$LOGIN_RESULT" | sed '/HTTP_CODE:/d'
fi

echo ""

# Test 5: Session Check
echo "📊 TEST 5: Session Check"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ -f /tmp/cookies.txt ]; then
    SESSION_CHECK=$(curl -s http://localhost:3001/auth/me -b /tmp/cookies.txt)
    if echo "$SESSION_CHECK" | grep -q "email"; then
        echo -e "${GREEN}✅ Session: Valid${NC}"
        echo "User info: $SESSION_CHECK"
    else
        echo -e "${RED}❌ Session: Invalid or not created${NC}"
    fi
fi

echo ""

# Test 6: Frontend Routes
echo "📊 TEST 6: Frontend Routes Check"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Test login page
LOGIN_PAGE=$(curl -s http://localhost:3000/login)
if echo "$LOGIN_PAGE" | grep -q "root"; then
    echo -e "${GREEN}✅ Login page (/login): Loads${NC}"
else
    echo -e "${RED}❌ Login page: Does not load${NC}"
fi

# Test insights page (should redirect if not authenticated)
INSIGHTS_PAGE=$(curl -s -L http://localhost:3000/insights -o /dev/null -w "%{http_code}")
echo "Insights page status: $INSIGHTS_PAGE"
if [ "$INSIGHTS_PAGE" = "200" ]; then
    echo -e "${GREEN}✅ Insights page (/insights): Accessible${NC}"
else
    echo -e "${YELLOW}⚠️  Insights page: Returns $INSIGHTS_PAGE (expected if not authenticated)${NC}"
fi

echo ""

# Summary
echo "📋 SUMMARY"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🔑 Test Credentials:"
echo "   Email: admin@test.com"
echo "   Password: password123"
echo ""
echo "🌐 Access URLs:"
echo "   Login: http://localhost:3000/login"
echo "   Insights: http://localhost:3000/insights"
echo ""
echo "💡 Next Steps:"
echo "   1. Open browser at http://localhost:3000/login"
echo "   2. Open browser console (F12)"
echo "   3. Enter credentials: admin@test.com / password123"
echo "   4. Check console for JavaScript errors"
echo "   5. Check Network tab for failed API requests"
echo ""
echo "🔍 If login page appears grey/blank:"
echo "   - Check browser console for React errors"
echo "   - Verify Vite is serving JS correctly"
echo "   - Try hard refresh (Ctrl+Shift+R)"
echo ""
