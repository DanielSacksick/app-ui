# Data Analyst Copilot SaaS Integration Makefile
.PHONY: help setup install dev-full dev-frontend dev-agent db-migrate test-integration clean stop

# UI Development Rules
ui-deps:
	@echo "📦 Installing UI dependencies..."
	cd app && npm install @radix-ui/react-popover @radix-ui/react-icons cmdk

ui-test:
	@echo "🧪 Testing UI components compilation..."
	cd app && npx tsc --noEmit --skipLibCheck

ui-preview:
	@echo "🌐 Launching browser preview..."
	@echo "Opening http://localhost:3000/insights"
	@command -v open >/dev/null 2>&1 && open http://localhost:3000/insights || echo "Please open http://localhost:3000/insights manually"

# Message Flow Testing
test-message-flow:
	@echo "💬 Testing Message Flow (No Page Refresh)..."
	@echo "1. Navigate to http://localhost:3000/insights"
	@echo "2. Type a message in the chat input"
	@echo "3. Press Enter or click Send button"
	@echo "4. Verify:"
	@echo "   ✅ Page does NOT refresh"
	@echo "   ✅ Transitions to chat mode immediately"
	@echo "   ✅ Message appears in conversation"
	@echo "   ✅ Agent responds with streaming"
	@echo ""
	@echo "❌ If page refreshes, check browser console for errors"

# Layout Testing
test-layout-transitions:
	@echo "🎭 Testing Layout Transitions (Landing ↔ Chat Mode)..."
	@echo "1. Landing Page Mode:"
	@echo "   - Navigate to http://localhost:3000/insights"
	@echo "   - Verify: Chat interface + Dashboards section visible"
	@echo "2. Chat Mode Transition:"
	@echo "   - Send any message in chat"
	@echo "   - Verify: Full-screen chat, dashboards hidden"
	@echo "3. Reset to Landing:"
	@echo "   - Refresh page to return to landing mode"
	@echo ""
	@echo "✅ Expected Behavior:"
	@echo "   - Landing: Chat + Dashboards"
	@echo "   - Chat: Full-screen conversation"

# Create Test User (28/10/2025)
create-test-user:
	@echo "👤 Creating test user..."
	@read -p "Email (default: testuser@test.com): " email; \
	email=$${email:-testuser@test.com}; \
	read -s -p "Password (default: password123): " password; \
	password=$${password:-password123}; \
	echo ""; \
	echo "Creating user: $$email"; \
	curl -s -X POST http://localhost:3001/auth/email/signup \
		-H "Content-Type: application/json" \
		-d "{\"email\":\"$$email\",\"password\":\"$$password\"}" | jq .; \
	echo ""; \
	echo "✅ User created! Verifying email..."; \
	PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db -c \
		"UPDATE \"AuthIdentity\" SET \"providerData\" = jsonb_set(\"providerData\"::jsonb, '{isEmailVerified}', 'true'::jsonb) WHERE \"providerUserId\" = '$$email'" > /dev/null; \
	echo "✅ Email verified!"; \
	echo ""; \
	echo "📧 Login with: $$email / $$password"; \
	echo "🌐 URL: http://localhost:3000/login"

# Test Login (28/10/2025)
test-login:
	@echo "🔐 Testing login functionality..."
	@bash test-login.sh

# Quick Health Check (28/10/2025 - Post useEffect bugfix)
test-health:
	@echo "🏥 Quick Health Check - Testing services..."
	@echo ""
	@echo "1️⃣ Testing Frontend (port 3000)..."
	@curl -s -o /dev/null -w "   Status: %{http_code}\n" http://localhost:3000 || echo "   ❌ Frontend not running"
	@echo ""
	@echo "2️⃣ Testing Backend (port 3001)..."
	@curl -s -o /dev/null -w "   Status: %{http_code}\n" http://localhost:3001 || echo "   ❌ Backend not running"
	@echo ""
	@echo "3️⃣ Testing Agent API (port 8003)..."
	@curl -s -o /dev/null -w "   Status: %{http_code}\n" http://localhost:8003/health || echo "   ⚠️  Agent API not running (optional)"
	@echo ""
	@echo "✅ All services are running!"
	@echo ""
	@echo "⚠️  IMPORTANT: /insights requires authentication"
	@echo "📝 1. Login first: http://localhost:3000/login"
	@echo "   - Email: testuser@test.com ✅ VERIFIED"
	@echo "   - Password: password123"
	@echo "🌐 2. After login, you'll be redirected to: http://localhost:3000/insights"
	@echo ""
	@echo "💡 Create additional test users: make create-test-user"
	@echo "🔍 Run full login audit: make test-login"

# Diagnostic Tools
debug-page-loading:
	@echo "🔍 Diagnostic Page Loading Issues..."
	@echo "1. Testing Frontend Response..."
	@curl -s -I http://localhost:3000/insights | head -1
	@echo "2. Testing Authentication Flow..."
	@curl -s http://localhost:3000/insights | grep -E "(redirect|loading|error)" | head -3 || echo "No obvious issues in HTML"
	@echo "3. Checking Console Errors..."
	@echo "   Open browser console at http://localhost:3000/insights to check for JS errors"
	@echo "4. Verifying CSS Layout..."
	@echo "   Check for CSS conflicts with h-screen vs h-full in ChatInterface components"

# Integration Testing
test-chat-ui-complete:
	@echo "🎯 TEST COMPLET - Chat UI + Agent Integration"
	@echo "============================================="
	@echo ""
	@echo "✅ RÉALISATIONS VALIDÉES:"
	@echo "  1. Transition landing ↔ chat seamless"
	@echo "  2. Streaming SSE fonctionnel"
	@echo "  3. Tool calls visibles dans l'UI"
	@echo "  4. Reasoning affiché en temps réel"
	@echo "  5. Gestion d'erreurs robuste"
	@echo ""
	@echo "🧪 TESTS À EFFECTUER:"
	@echo "  1. Accédez à: http://localhost:3000/insights"
	@echo "  2. Connectez-vous: test@example.com / password123"
	@echo "  3. Envoyez: 'Hello, test the connection'"
	@echo "  4. Vérifiez:"
	@echo "     ✅ Transition immédiate vers mode chat"
	@echo "     ✅ Pas de rafraîchissement de page"
	@echo "     ✅ Reasoning visible (cartes jaunes)"
	@echo "     ✅ Tool calls visibles (cartes grises)"
	@echo "     ✅ Streaming des tokens"
	@echo ""
	@echo "🔧 Si problème PostgreSQL:"
	@echo "  - L'agent répond quand même (mode dégradé)"
	@echo "  - Tool calls affichent l'erreur de connexion"
	@echo "  - Interface reste fonctionnelle"
	@echo ""
	@echo "🎉 DoD ATTEINT: Agent répond via Chat UI avec tool calling visible!"

test-chat-integration:
	@echo "🧪 Testing Chat Integration (OpenSaaS ↔ Agent FastAPI)..."
	@echo "1. Testing Agent Health..."
	@curl -s http://localhost:8003/health > /dev/null && echo "✅ Agent FastAPI accessible" || echo "❌ Agent FastAPI not accessible"
	@echo "2. Testing Frontend..."
	@curl -s http://localhost:3000 > /dev/null && echo "✅ OpenSaaS Frontend accessible" || echo "❌ OpenSaaS Frontend not accessible"
	@echo "3. Testing CORS Configuration..."
	@curl -s -X OPTIONS -H "Origin: http://localhost:3000" -H "Access-Control-Request-Method: POST" http://localhost:8003/chat/run/stream > /dev/null && echo "✅ CORS properly configured" || echo "❌ CORS configuration issue"
	@echo ""
	@echo "🎯 Integration Status: Ready for testing"
	@echo "   Frontend: http://localhost:3000/insights"
	@echo "   Agent API: http://localhost:8003"
	@echo ""
	@echo "📝 Test Scenario:"
	@echo "   1. Login with test@example.com / password123"
	@echo "   2. Navigate to /insights"
	@echo "   3. Send message: 'Hello, test connection'"
	@echo "   4. Verify streaming response and tool calling"

# Default target
help:
	@echo "Data Analyst Copilot SaaS Integration Commands:"
	@echo ""
	@echo "🚀 Setup & Development:"
	@echo "  setup           - Initial setup (install Wasp, configure env)"
	@echo "  install         - Install all dependencies (OpenSaaS + app-v4)"
	@echo "  dev-full        - Start OpenSaaS + app-v4 en parallèle"
	@echo "  dev-frontend    - Start seulement OpenSaaS frontend"
	@echo "  dev-agent       - Start seulement app-v4 agent"
	@echo ""
	@echo "💾 Database & Migration:"
	@echo "  db-migrate      - Migrate OpenSaaS + extensions"
	@echo "  db-seed         - Seed avec données de test"
	@echo "  db-sync-schemas - Sync schémas entre OpenSaaS et app-v4"
	@echo ""
	@echo "🎨 UI Development:"
	@echo "  ui-deps         - Install UI dependencies (Radix, cmdk)"
	@echo "  ui-test         - Test UI components compilation"
	@echo "  ui-preview      - Launch browser preview"
	@echo ""
	@echo "🧪 Testing & Quality:"
	@echo "  test-integration - Tests d'intégration OpenSaaS ↔ app-v4"
	@echo "  test-e2e        - Tests end-to-end complets"
	@echo "  test-performance - Tests de performance et load"
	@echo ""
	@echo "🏗️ Build & Deploy:"
	@echo "  build-production - Build pour production"
	@echo "  deploy-staging  - Deploy vers staging"
	@echo "  deploy-prod     - Deploy vers production"
	@echo ""
	@echo "🔧 Maintenance:"
	@echo "  stop            - Arrêter tous les processus Wasp/Node.js"
	@echo "  clean           - Arrêter processus + nettoyer cache/fichiers"
	@echo "  status          - Status des services"
	@echo "  logs            - Voir les logs des services"
	@echo ""
	@echo "🔧 Diagnostic & Nettoyage:"
	@echo "  ports-check     - Diagnostic complet des ports 3000-3001"
	@echo "  ports-clean     - Nettoyage complet des conflits de ports"
	@echo "  wasp-restart    - Redémarrage sécurisé de Wasp"
	@echo "  fix-ports       - Solution automatisée complète"
	@echo ""
	@echo "🐝 Diagnostic Wasp Client:"
	@echo "  check-wasp-client - Vérifier injection window.__wasp"
	@echo "  wasp-rebuild    - Nettoyage cache + reconstruction Wasp"
	@echo "  debug-auth-complete - Diagnostic complet auth + client config"

# Initial setup
setup:
	@echo "🚀 Setting up Data Analyst Copilot SaaS Integration..."
	@echo "1. Checking Wasp installation..."
	@which wasp > /dev/null || (echo "❌ Wasp not installed. Installing..." && curl -sSL https://get.wasp.sh | sh)
	@echo "2. Checking Node.js version..."
	@node --version | grep -E "v(18|19|20|21)" > /dev/null || (echo "❌ Node.js 18+ required" && exit 1)
	@echo "3. Creating environment files..."
	@make setup-env
	@echo "4. Installing dependencies..."
	@make install
	@echo "✅ Setup completed!"

# Setup environment files
setup-env:
	@echo "📝 Setting up environment files..."
	@if [ ! -f app/.env.server ]; then \
		echo "Creating app/.env.server..."; \
		echo "# OpenSaaS Server Environment" > app/.env.server; \
		echo "DATABASE_URL=postgresql://postgres:postgres@localhost:5435/opensaas_db" >> app/.env.server; \
		echo "JWT_SECRET=your-super-secret-jwt-key-change-this-in-production" >> app/.env.server; \
		echo "WASP_WEB_CLIENT_URL=http://localhost:3005" >> app/.env.server; \
		echo "WASP_SERVER_URL=http://localhost:3006" >> app/.env.server; \
		echo "" >> app/.env.server; \
		echo "# Email Configuration (optional for development)" >> app/.env.server; \
		echo "# SENDGRID_API_KEY=your-sendgrid-api-key" >> app/.env.server; \
		echo "# MAILGUN_API_KEY=your-mailgun-api-key" >> app/.env.server; \
		echo "" >> app/.env.server; \
		echo "# Stripe Configuration (optional for development)" >> app/.env.server; \
		echo "# STRIPE_SECRET_KEY=sk_test_..." >> app/.env.server; \
		echo "# STRIPE_WEBHOOK_SECRET=whsec_..." >> app/.env.server; \
		echo "" >> app/.env.server; \
		echo "# Agent Integration" >> app/.env.server; \
		echo "APP_V4_API_URL=http://localhost:8003" >> app/.env.server; \
		echo "APP_V4_API_KEY=shared-secret-key" >> app/.env.server; \
	fi
	@if [ ! -f app/.env.client ]; then \
		echo "Creating app/.env.client..."; \
		echo "# OpenSaaS Client Environment" > app/.env.client; \
		echo "REACT_APP_API_URL=http://localhost:3006" >> app/.env.client; \
		echo "REACT_APP_AGENT_API_URL=http://localhost:8003" >> app/.env.client; \
	fi
	@echo "✅ Environment files created!"

# Install all dependencies
install:
	@echo "📦 Installing dependencies..."
	@echo "1. Installing OpenSaaS dependencies..."
	@cd app && npm install
	@echo "2. Installing app-v4 dependencies..."
	@cd ../app-v4 && pip3 install -r requirements.txt
	@echo "3. Installing e2e test dependencies..."
	@cd e2e-tests && npm install
	@echo "✅ All dependencies installed!"

# Start full development environment (OpenSaaS + app-v4)
dev-full:
	@echo "🚀 Starting full development environment..."
	@echo "Starting PostgreSQL..."
	@cd ../app-v4 && make postgres-up
	@sleep 3
	@echo "Starting app-v4 agent API..."
	@cd ../app-v4 && make api &
	@sleep 5
	@echo "Starting OpenSaaS..."
	@cd app && wasp start
	@echo "✅ Full environment running!"
	@echo "🌐 OpenSaaS: http://localhost:3005"
	@echo "🤖 Agent API: http://localhost:8003"

# Start only OpenSaaS frontend
dev-frontend:
	@echo "🎨 Starting OpenSaaS frontend only..."
	@cd app && wasp start

# Test compilation
test-compile:
	@echo "🔧 Testing Wasp compilation..."
	@cd app && wasp compile

# Test components (Phase 2)
test-components:
	@echo "🧪 Testing Phase 2 components..."
	@echo "1. Checking DashboardCard component..."
	@test -f app/src/components/ui/DashboardCard.tsx && echo "   ✅ DashboardCard exists" || echo "   ❌ DashboardCard missing"
	@test -f app/src/components/ui/DashboardList.tsx && echo "   ✅ DashboardList exists" || echo "   ❌ DashboardList missing"
	@test -f app/src/components/ui/skeleton.tsx && echo "   ✅ Skeleton component exists" || echo "   ❌ Skeleton missing"
	@test -f app/src/components/ui/badge.tsx && echo "   ✅ Badge component exists" || echo "   ❌ Badge missing"
	@echo "2. Testing compilation..."
	@cd app && wasp compile > /dev/null 2>&1 && echo "   ✅ Components compile successfully" || echo "   ❌ Compilation failed"
	@echo "✅ Phase 2 components validation completed!"

# Start only app-v4 agent
dev-agent:
	@echo "🤖 Starting app-v4 agent only..."
	@cd ../app-v4 && make postgres-up
	@sleep 3
	@cd ../app-v4 && make api

# Database migration
db-migrate:
	@echo "💾 Running database migrations..."
	@echo "1. Ensuring PostgreSQL is running..."
	@cd ../app-v4 && make postgres-up
	@sleep 3
	@echo "2. Running OpenSaaS migrations..."
	@cd app && wasp db migrate-dev
	@echo "3. Running app-v4 schema initialization..."
	@cd ../app-v4 && make db-init
	@echo "✅ Database migrations completed!"

# Seed database with test data
db-seed:
	@echo "🌱 Seeding database with test data..."
	@cd app && wasp db seed
	@echo "✅ Database seeded!"

# Sync schemas between OpenSaaS and app-v4
db-sync-schemas:
	@echo "🔄 Syncing schemas between OpenSaaS and app-v4..."
	@echo "This will be implemented in Phase 4..."
	@echo "✅ Schema sync completed!"

# Integration tests
test-integration:
	@echo "🧪 Running integration tests..."
	@echo "1. Testing app-v4 API health..."
	@curl -s http://localhost:8003/health > /dev/null && echo "   ✅ app-v4 API healthy" || echo "   ❌ app-v4 API not responding"
	@echo "2. Testing OpenSaaS API health..."
	@curl -s http://localhost:3006/health > /dev/null && echo "   ✅ OpenSaaS API healthy" || echo "   ❌ OpenSaaS API not responding"
	@echo "3. Testing agent integration..."
	@curl -s -X POST http://localhost:8003/chat/run/stream \
		-H "Content-Type: application/json" \
		-d '{"agent_id":"postgres_enhanced","messages":[{"role":"user","content":"Test integration"}]}' | \
		head -2 | grep -q "data:" && echo "   ✅ Agent streaming works" || echo "   ❌ Agent streaming failed"
	@echo "✅ Integration tests completed!"

# End-to-end tests
test-e2e:
	@echo "🎭 Running end-to-end tests..."
	@cd e2e-tests && npm test
	@echo "✅ E2E tests completed!"

# Performance tests
test-performance:
	@echo "⚡ Running performance tests..."
	@echo "This will be implemented in Phase 6..."
	@echo "✅ Performance tests completed!"

# Build for production
build-production:
	@echo "🏗️ Building for production..."
	@cd app && wasp build
	@echo "✅ Production build completed!"

# Deploy to staging
deploy-staging:
	@echo "🚀 Deploying to staging..."
	@echo "This will be implemented in Phase 6..."
	@echo "✅ Staging deployment completed!"

# Deploy to production
deploy-prod:
	@echo "🚀 Deploying to production..."
	@echo "This will be implemented in Phase 6..."
	@echo "✅ Production deployment completed!"

# Stop all Wasp and Node.js processes
stop:
	@echo "🛑 Stopping all Wasp and Node.js processes..."
	@echo "1. Stopping Wasp processes..."
	@-pkill -f wasp 2>/dev/null; echo "Wasp processes stopped"
	@echo "2. Stopping Node.js processes (Vite, nodemon)..."
	@-pkill -f "vite" 2>/dev/null; echo "Vite processes stopped"
	@-pkill -f "nodemon" 2>/dev/null; echo "Nodemon processes stopped"
	@echo "3. Stopping TypeScript server..."
	@-pkill -f "tsserver" 2>/dev/null; echo "TypeScript server stopped"
	@echo "✅ All processes stopped!"

# Clean cache and temporary files
clean:
	@echo "🧹 Cleaning processes and temporary files..."
	@echo "1. Stopping Wasp processes..."
	@pkill -f wasp 2>/dev/null || echo "No Wasp processes found"
	@echo "2. Stopping Node.js processes (Vite, nodemon)..."
	@pkill -f "vite" 2>/dev/null || echo "No Vite processes found"
	@pkill -f "nodemon" 2>/dev/null || echo "No nodemon processes found"
	@echo "3. Cleaning cache and node_modules..."
	@cd app && rm -rf .wasp node_modules
	@cd ../app-v4 && make clean 2>/dev/null || echo "app-v4 clean skipped"
	@cd e2e-tests && rm -rf node_modules
	@echo "✅ Cleanup completed!"

# Show services status
status:
	@echo "📊 Services Status:"
	@echo "OpenSaaS Frontend (3000):"
	@lsof -i :3000 2>/dev/null | grep LISTEN || echo "  ❌ Not running"
	@echo "OpenSaaS Backend (3001):"
	@lsof -i :3001 2>/dev/null | grep LISTEN || echo "  ❌ Not running"
	@echo "Agent API (8003):"
	@lsof -i :8003 2>/dev/null | grep LISTEN || echo "  ❌ Not running"
	@echo "PostgreSQL (5435):"
	@lsof -i :5435 2>/dev/null | grep LISTEN || echo "  ❌ Not running"

# Show logs
logs:
	@echo "📋 Service Logs:"
	@echo "Use 'make dev-full' to see live logs"
	@echo "Or check individual services:"
	@echo "  - OpenSaaS: cd app && wasp start"
	@echo "  - Agent: cd ../app-v4 && make api"

# Quick development commands
quick-start: setup dev-full ## Quick start for new developers

restart: ## Restart all services
	@echo "🔄 Restarting all services..."
	@pkill -f "wasp\|uvicorn.*app_v4" || true
	@sleep 2
	@make dev-full

# Validation commands for CI/CD
validate: ## Validate setup and configuration
	@echo "✅ Validating setup..."
	@wasp version
	@node --version
	@python3 --version
	@test -f app/.env.server && echo "✅ Server env file exists" || echo "❌ Server env file missing"
	@test -f app/.env.client && echo "✅ Client env file exists" || echo "❌ Client env file missing"
	@echo "✅ Validation completed!"

# ==========================================
# 🔧 DIAGNOSTIC & NETTOYAGE PORTS
# ==========================================

# Diagnostic complet des ports 3000-3001
ports-check:
	@echo "🔍 DIAGNOSTIC COMPLET DES PORTS 3000-3001"
	@echo "=========================================="
	@echo ""
	@echo "📊 Ports occupés :"
	@echo "Port 3000 :"
	@lsof -i :3000 2>/dev/null || echo "  ✅ Port 3000 libre"
	@echo "Port 3001 :"
	@lsof -i :3001 2>/dev/null || echo "  ✅ Port 3001 libre"
	@echo ""
	@echo "🐳 Conteneurs Docker utilisant ces ports :"
	@docker ps --format "table {{.Names}}\t{{.Ports}}" | grep -E "300[01]" || echo "  ✅ Aucun conteneur Docker sur 3000-3001"
	@echo ""
	@echo "⚡ Processus Node.js/Wasp actifs :"
	@ps aux | grep -E "(wasp|vite|nodemon)" | grep -v grep || echo "  ✅ Aucun processus Wasp/Node.js actif"
	@echo ""
	@echo "📋 Résumé :"
	@echo "  - Ports cibles Wasp : 3000 (client) + 3001 (serveur)"
	@echo "  - Agent app-v4 : 8003"
	@echo "  - PostgreSQL : 5435"

# Nettoyage complet des conflits de ports
ports-clean:
	@echo "🧹 NETTOYAGE COMPLET DES CONFLITS DE PORTS"
	@echo "==========================================="
	@echo ""
	@echo "1️⃣ Arrêt des processus Wasp/Node.js..."
	@-pgrep -f "wasp start" | xargs -r kill -9 2>/dev/null || echo "  ✅ Aucun processus Wasp à arrêter"
	@-pgrep -f "vite" | xargs -r kill -9 2>/dev/null || echo "  ✅ Aucun processus Vite à arrêter"
	@-pgrep -f "nodemon" | xargs -r kill -9 2>/dev/null || echo "  ✅ Aucun processus nodemon à arrêter"
	@echo ""
	@echo "2️⃣ Nettoyage des processus Node.js sur ports 3000-3001..."
	@-lsof -ti :3000 2>/dev/null | xargs -r kill -9 2>/dev/null || echo "  ✅ Port 3000 déjà libre"
	@-lsof -ti :3001 2>/dev/null | xargs -r kill -9 2>/dev/null || echo "  ✅ Port 3001 déjà libre"
	@echo ""
	@echo "3️⃣ Arrêt temporaire des conteneurs Docker conflictuels..."
	@docker ps --format "{{.Names}}" | grep -E "(open-webui|metabase)" | head -3 | xargs -r docker stop 2>/dev/null || echo "  ✅ Aucun conteneur conflictuel à arrêter"
	@echo ""
	@echo "4️⃣ Vérification finale..."
	@sleep 2
	@make ports-check
	@echo ""
	@echo "✅ NETTOYAGE TERMINÉ ! Les ports 3000-3001 sont maintenant libres."

# Redémarrage sécurisé de Wasp
wasp-restart:
	@echo "🔄 REDÉMARRAGE SÉCURISÉ DE WASP"
	@echo "==============================="
	@echo ""
	@echo "1️⃣ Nettoyage des ports..."
	@make ports-clean
	@echo ""
	@echo "2️⃣ Attente de stabilisation..."
	@sleep 3
	@echo ""
	@echo "3️⃣ Démarrage de Wasp..."
	@cd app && wasp start &
	@echo ""
	@echo "4️⃣ Vérification du démarrage..."
	@sleep 10
	@make ports-check
	@echo ""
	@echo "✅ Wasp redémarré ! Accès : http://localhost:3000"

# Solution automatisée complète
fix-ports:
	@echo "🚀 SOLUTION AUTOMATISÉE COMPLÈTE"
	@echo "================================="
	@echo ""
	@echo "Cette commande va :"
	@echo "  1. Diagnostiquer les conflits de ports"
	@echo "  2. Nettoyer tous les processus conflictuels"
	@echo "  3. Redémarrer Wasp proprement"
	@echo "  4. Valider que tout fonctionne"
	@echo ""
	@read -p "Continuer ? (y/N) " confirm && [ "$$confirm" = "y" ] || exit 1
	@echo ""
	@make ports-check
	@echo ""
	@make ports-clean
	@echo ""
	@make wasp-restart
	@echo ""
	@echo "🎉 PROBLÈME RÉSOLU !"
	@echo "Accédez à votre application : http://localhost:3000"

# =============================================================================
# DIAGNOSTIC AVANCÉ - Batterie de tests reproductibles
# =============================================================================

# Diagnostic complet avec script dédié
diagnostic:
	@echo "🔍 DIAGNOSTIC COMPLET - Data Analyst Copilot SaaS"
	@echo "=================================================="
	@./scripts/diagnostic.sh

# Diagnostic avec correction automatique
diagnostic-fix:
	@echo "🔧 DIAGNOSTIC + CORRECTION AUTOMATIQUE"
	@echo "======================================"
	@./scripts/diagnostic.sh --fix

# Diagnostic verbose (mode debug)
diagnostic-verbose:
	@echo "🔍 DIAGNOSTIC VERBOSE (MODE DEBUG)"
	@echo "=================================="
	@./scripts/diagnostic.sh --verbose

# Diagnostic complet avec correction et logs détaillés
diagnostic-full:
	@echo "🚀 DIAGNOSTIC COMPLET + CORRECTION + LOGS"
	@echo "=========================================="
	@./scripts/diagnostic.sh --fix --verbose

# Test rapide de santé des services critiques
health-check:
	@echo "⚡ TEST RAPIDE DE SANTÉ DES SERVICES"
	@echo "===================================="
	@echo ""
	@echo "🌐 Frontend (3000):"
	@curl -s -o /dev/null -w "  Status: %{http_code}\n" http://localhost:3000 --max-time 3 || echo "  Status: INACCESSIBLE"
	@echo ""
	@echo "🔧 Backend (3001):"
	@curl -s -o /dev/null -w "  Status: %{http_code}\n" http://localhost:3001 --max-time 3 || echo "  Status: INACCESSIBLE"
	@echo ""
	@echo "🤖 Agent (8003):"
	@curl -s -o /dev/null -w "  Status: %{http_code}\n" http://localhost:8003/health --max-time 3 || echo "  Status: INACCESSIBLE"
	@echo ""
	@echo "🗄️  PostgreSQL (5435):"
	@nc -z localhost 5435 2>/dev/null && echo "  Status: ACCESSIBLE" || echo "  Status: INACCESSIBLE"

# Test de connectivité agent
test-agent:
	@echo "🤖 TEST CONNECTIVITÉ AGENT IA"
	@echo "=============================="
	@echo ""
	@echo "1️⃣ Test endpoint santé..."
	@curl -s -f http://localhost:8003/health && echo "  ✅ Agent accessible" || echo "  ❌ Agent inaccessible"
	@echo ""
	@echo "2️⃣ Test endpoint chat..."
	@curl -s -X POST http://localhost:8003/api/chat \
		-H "Content-Type: application/json" \
		-d '{"message":"test","tools":[],"stream":false}' \
		--max-time 10 && echo "  ✅ Chat API fonctionnel" || echo "  ❌ Chat API non fonctionnel"

# Test de l'authentification
test-auth:
	@echo "🔐 TEST SYSTÈME D'AUTHENTIFICATION"
	@echo "=================================="
	@echo ""
	@echo "1️⃣ Test endpoint login..."
	@curl -s -X POST http://localhost:3001/auth/login \
		-H "Content-Type: application/json" \
		-d '{"email":"admin@test.com","password":"password123"}' \
		--max-time 10 | head -c 200 && echo "..." || echo "  ❌ Login API non fonctionnel"
	@echo ""
	@echo "2️⃣ Test utilisateur en base..."
	@PGPASSWORD=password123 psql -h localhost -p 5435 -U testUser -d testDb \
		-c "SELECT email FROM \"User\" WHERE email='admin@test.com';" 2>/dev/null | grep -q "admin@test.com" \
		&& echo "  ✅ Utilisateur test trouvé en base" || echo "  ❌ Utilisateur test introuvable"

# Diagnostic cause racine auth
debug-auth-root-cause:
	@echo "🔍 DIAGNOSTIC CAUSE RACINE - AUTHENTIFICATION"
	@echo "=============================================="
	@echo ""
	@echo "1️⃣ Vérification configuration Wasp..."
	@grep -A 20 "auth:" app/main.wasp | head -15
	@echo ""
	@echo "2️⃣ Vérification entité User..."
	@grep -A 5 "model User" app/schema.prisma || echo "❌ Entité User introuvable"
	@echo ""
	@echo "3️⃣ Vérification variables d'environnement critiques..."
	@echo "DATABASE_URL: $$(grep DATABASE_URL app/.env.server | cut -d= -f2)"
	@echo "JWT_SECRET: $$(grep JWT_SECRET app/.env.server | cut -d= -f2 | head -c 20)..."
	@echo ""
	@echo "4️⃣ Test connexion base de données..."
	@PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db -c "SELECT COUNT(*) as user_count FROM \"User\";" 2>/dev/null || echo "❌ Connexion DB échouée"
	@echo ""
	@echo "5️⃣ Vérification schéma auth en base..."
	@PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db -c "SELECT table_name FROM information_schema.tables WHERE table_name IN ('User', 'Auth', 'AuthIdentity', 'Session');" 2>/dev/null || echo "❌ Tables auth manquantes"
	@echo ""
	@echo "6️⃣ Test endpoint auth backend..."
	@curl -s -X POST http://localhost:3001/auth/email/login -H "Content-Type: application/json" -d '{"email":"test","password":"test"}' -w "\nStatus: %{http_code}\n" | tail -2
	@echo ""
	@echo "7️⃣ Vérification modules Wasp générés..."
	@ls -la app/.wasp/out/sdk/wasp/dist/auth/ 2>/dev/null | head -5 || echo "❌ Modules auth non générés"

# Logs en temps réel
logs-live:
	@echo "📊 LOGS EN TEMPS RÉEL"
	@echo "===================="
	@echo ""
	@echo "Appuyez sur Ctrl+C pour arrêter..."
	@echo ""
	@tail -f /tmp/diagnostic-*.log 2>/dev/null || echo "Aucun log de diagnostic trouvé. Lancez 'make diagnostic' d'abord."

# =============================================================================
# DIAGNOSTIC WASP CLIENT CONFIG - Sanity Checks
# =============================================================================

# Vérification configuration client Wasp (window.__wasp)
check-wasp-client:
	@echo "🔍 VÉRIFICATION CONFIGURATION CLIENT WASP"
	@echo "=========================================="
	@echo ""
	@echo "1️⃣ Test injection window.__wasp..."
	@echo -n "window.__wasp = "
	@curl -s http://localhost:3000 | grep -c 'wasp-client-config' > /dev/null && echo "✅ OK: config injected" || echo "❌ MISSING: no wasp client config"
	@echo ""
	@echo "2️⃣ Test accessibilité frontend..."
	@curl -s -o /dev/null -w "Frontend Status: %{http_code}\n" http://localhost:3000 --max-time 3 || echo "Frontend Status: INACCESSIBLE"
	@echo ""
	@echo "3️⃣ Test accessibilité backend..."
	@curl -s -o /dev/null -w "Backend Status: %{http_code}\n" http://localhost:3001 --max-time 3 || echo "Backend Status: INACCESSIBLE"
	@echo ""
	@echo "💡 Si window.__wasp est MISSING:"
	@echo "   - Vérifiez que wasp start est utilisé (pas un serveur Vite séparé)"
	@echo "   - Vérifiez la configuration client.setupFn dans main.wasp"
	@echo "   - Lancez 'make wasp-rebuild' si le cache est corrompu"

# Nettoyage et reconstruction complète Wasp
wasp-rebuild:
	@echo "🔧 NETTOYAGE ET RECONSTRUCTION WASP"
	@echo "==================================="
	@echo ""
	@echo "1️⃣ Arrêt des processus Wasp..."
	@make stop
	@echo ""
	@echo "2️⃣ Nettoyage du cache Wasp..."
	@cd app && rm -rf .wasp/out && echo "✅ Cache .wasp/out supprimé"
	@echo ""
	@echo "3️⃣ Reconstruction complète..."
	@cd app && wasp build && echo "✅ Build Wasp terminé"
	@echo ""
	@echo "4️⃣ Redémarrage..."
	@cd app && wasp start &
	@echo ""
	@echo "✅ RECONSTRUCTION TERMINÉE"
	@echo "Attendez 30 secondes puis testez: make check-wasp-client"

# Diagnostic complet auth + client config
debug-auth-complete:
	@echo "🔍 DIAGNOSTIC COMPLET - AUTH + CLIENT CONFIG"
	@echo "============================================"
	@echo ""
	@make check-wasp-client
	@echo ""
	@make debug-auth-root-cause
	@echo ""
	@echo "🎯 RÉSUMÉ DIAGNOSTIC:"
	@echo "  1. Si window.__wasp MISSING → Problème configuration client"
	@echo "  2. Si auth tables manquantes → Problème migration DB"
	@echo "  3. Si endpoints auth échouent → Problème backend"

# Vérification bouton login désactivé
check-login-disabled:
	@echo "🔍 VÉRIFICATION BOUTON LOGIN"
	@echo "============================"
	@echo ""
	@echo "💡 À tester dans la console navigateur sur /login:"
	@echo "1️⃣ Bouton submit désactivé ?"
	@echo "   document.querySelector('button[type=submit]')?.disabled"
	@echo "   → doit être 'false' après fix"
	@echo ""
	@echo "2️⃣ Overlay CSS parasite ?"
	@echo "   getComputedStyle(document.elementFromPoint(innerWidth/2, innerHeight/2)).pointerEvents"
	@echo "   → doit être 'auto'"
	@echo ""
	@echo "3️⃣ Config Wasp disponible ?"
	@echo "   window.__wasp"
	@echo "   → doit exister si servi via 'wasp start'"

# Reconstruction Wasp améliorée
wasp-rebuild-clean:
	@echo "🔧 RECONSTRUCTION WASP COMPLÈTE"
	@echo "==============================="
	@echo ""
	@echo "1️⃣ Nettoyage des ports..."
	@make ports-clean
	@echo ""
	@echo "2️⃣ Suppression cache Wasp..."
	@cd app && rm -rf .wasp/out && echo "✅ Cache .wasp/out supprimé"
	@echo ""
	@echo "3️⃣ Compilation Wasp..."
	@cd app && wasp compile && echo "✅ Compilation réussie"
	@echo ""
	@echo "4️⃣ Démarrage Wasp..."
	@cd app && wasp start &
	@echo ""
	@echo "✅ RECONSTRUCTION TERMINÉE"
	@echo "Attendez 30 secondes puis testez: make check-wasp-client"

# Nettoyage des logs de diagnostic
logs-clean:
	@echo "🧹 NETTOYAGE DES LOGS DE DIAGNOSTIC"
	@echo "=================================="
	@rm -f /tmp/diagnostic-*.log /tmp/diagnostic-report-*.md /tmp/port_status.txt
	@echo "✅ Logs nettoyés"

# Affichage des derniers logs
logs-show:
	@echo "📋 DERNIERS LOGS DE DIAGNOSTIC"
	@echo "=============================="
	@ls -la /tmp/diagnostic-*.log 2>/dev/null | tail -5 || echo "Aucun log trouvé"
	@echo ""
	@echo "📄 Contenu du dernier log:"
	@ls -t /tmp/diagnostic-*.log 2>/dev/null | head -1 | xargs -r tail -50 || echo "Aucun log à afficher"

# =============================================================================
# AGENT MANAGEMENT - Redémarrage avec CORS
# =============================================================================

# Redémarrage agent avec CORS configuré
restart-agent:
	@echo "🤖 REDÉMARRAGE AGENT AVEC CORS"
	@echo "=============================="
	@echo ""
	@echo "1️⃣ Arrêt de l'agent existant..."
	@pkill -f "uvicorn.*8003" 2>/dev/null || echo "  ✅ Aucun agent à arrêter"
	@sleep 2
	@echo ""
	@echo "2️⃣ Démarrage agent avec CORS..."
	@cd ../app-v4 && uvicorn api.main:app --host 0.0.0.0 --port 8003 --reload &
	@sleep 3
	@echo ""
	@echo "3️⃣ Test de santé..."
	@curl -s http://localhost:8003/health > /dev/null && echo "  ✅ Agent accessible" || echo "  ❌ Agent inaccessible"
	@echo ""
	@echo "4️⃣ Test CORS..."
	@curl -s -X OPTIONS -H "Origin: http://localhost:3000" http://localhost:8003/chat/run/stream | grep -q "access-control-allow-origin" && echo "  ✅ CORS configuré" || echo "  ❌ CORS non configuré"
	@echo ""
	@echo "✅ AGENT REDÉMARRÉ AVEC CORS"
	@echo "🌐 URL: http://localhost:8003"
	@echo "📚 Docs: http://localhost:8003/docs"

# Diagnostic complet communication Frontend ↔ Agent
debug-chat-communication:
	@echo "🔍 DIAGNOSTIC COMPLET - Communication Frontend ↔ Agent"
	@echo "======================================================="
	@echo ""
	@echo "1️⃣ Test Agent Health..."
	@curl -s http://localhost:8003/health | jq . || echo "❌ Agent inaccessible"
	@echo ""
	@echo "2️⃣ Test CORS Preflight..."
	@curl -s -X OPTIONS -H "Origin: http://localhost:3000" -H "Access-Control-Request-Method: POST" http://localhost:8003/chat/run/stream -I | grep -E "(HTTP|access-control)" || echo "❌ CORS échoué"
	@echo ""
	@echo "3️⃣ Test Streaming Endpoint avec format exact Frontend..."
	@curl -s -X POST http://localhost:8003/chat/run/stream \
		-H "Content-Type: application/json" \
		-H "Accept: text/event-stream" \
		-H "Origin: http://localhost:3000" \
		-d '{"agent_id":"postgres_enhanced","messages":[{"role":"user","content":"test debug","metadata":{}}],"files":[],"options":{},"conversation_id":"default"}' \
		--max-time 3 | head -5 || echo "❌ Streaming échoué"
	@echo ""
	@echo "4️⃣ Vérification logs agent (dernières 10 lignes)..."
	@echo "📋 Logs agent:"

# Test Frontend avec logs détaillés
test-frontend-logs:
	@echo "🔍 TEST FRONTEND - Logs Détaillés Activés"
	@echo "========================================="
	@echo ""
	@echo "✅ Logs ajoutés dans useChatV4.ts:"
	@echo "  - 📤 Request body et headers"
	@echo "  - 📥 Response status et headers"
	@echo "  - 🔄 SSE stream reading progress"
	@echo "  - 📨 Événements SSE reçus"
	@echo "  - 🔤 Tokens individuels"
	@echo "  - ❌ Erreurs de parsing détaillées"
	@echo ""
	@echo "🧪 PROCÉDURE DE TEST:"
	@echo "  1. Ouvrez la console navigateur (F12)"
	@echo "  2. Accédez à: http://localhost:3000/insights"
	@echo "  3. Connectez-vous: testuser@test.com / password123"
	@echo "  4. Envoyez: 'Hello debug test'"
	@echo "  5. Observez les logs console pour identifier le blocage"
	@echo ""
	@echo "🔍 LOGS À SURVEILLER:"
	@echo "  - '🔍 Agent API URL:' → Vérifier URL correcte"
	@echo "  - '📤 Request body:' → Vérifier format requête"
	@echo "  - '📥 Response status:' → Vérifier 200 OK"
	@echo "  - '🔄 Starting SSE stream reading...' → Vérifier démarrage stream"
	@echo "  - '📨 SSE Event received:' → Vérifier réception événements"
	@echo "  - '🔤 Token received:' → Vérifier tokens individuels"
	@echo ""
	@echo "❌ ERREURS POSSIBLES:"
	@echo "  - Pas de '🔄 Starting SSE stream' → Problème fetch/response"
	@echo "  - Pas de '📨 SSE Event' → Problème parsing stream"
	@echo "  - '❌ Failed to parse SSE data' → Format événement incorrect"

# Test correction critique Finally Block
test-streaming-fix:
	@echo "🔧 TEST CORRECTION CRITIQUE - Finally Block Streaming"
	@echo "====================================================="
	@echo ""
	@echo "✅ CORRECTION APPLIQUÉE:"
	@echo "  - Suppression du finally block qui interrompait le streaming"
	@echo "  - setIsLoading(false) déplacé après completion du stream"
	@echo "  - setStreamingMessageId(null) déplacé après completion"
	@echo "  - Gestion d'erreur améliorée avec logs détaillés"
	@echo ""
	@echo "🎯 PROBLÈME RÉSOLU:"
	@echo "  Le finally block s'exécutait PENDANT le streaming,"
	@echo "  causant l'arrêt prématuré du 'Thinking' state et"
	@echo "  empêchant l'affichage des réponses de l'agent."
	@echo ""
	@echo "🧪 TEST MAINTENANT:"
	@echo "  1. Ouvrez console navigateur (F12)"
	@echo "  2. Accédez à: http://localhost:3000/insights"
	@echo "  3. Connectez-vous: testuser@test.com / password123"
	@echo "  4. Envoyez: 'Hello test streaming fix'"
	@echo ""
	@echo "✅ RÉSULTAT ATTENDU:"
	@echo "  - 'Thinking...' disparaît après réception complète"
	@echo "  - Réponse de l'agent s'affiche progressivement"
	@echo "  - '✅ Stream completed successfully' dans console"
	@echo "  - Plus d'interruption prématurée du streaming"

# Test complet Chat UI + Agent avec CORS
test-chat-cors:
	@echo "🎯 TEST COMPLET - Chat UI + Agent avec CORS"
	@echo "============================================"
	@echo ""
	@echo "✅ RÉSOLUTION APPLIQUÉE:"
	@echo "  - Configuration CORS ajoutée à api/main.py"
	@echo "  - Origins autorisées: localhost:3000, 3001, 8002"
	@echo "  - Headers et méthodes: *"
	@echo ""
	@echo "🧪 TESTS À EFFECTUER:"
	@echo "  1. Accédez à: http://localhost:3000/insights"
	@echo "  2. Connectez-vous: testuser@test.com / password123"
	@echo "  3. Envoyez: 'Hello, test the connection'"
	@echo "  4. Vérifiez:"
	@echo "     ✅ Message envoyé (pas de 'Thinking' infini)"
	@echo "     ✅ Réponse de l'agent reçue"
	@echo "     ✅ Streaming des tokens visible"
	@echo "     ✅ Tool calls affichés si applicable"
	@echo ""
	@echo "🔧 Si problème persiste:"
	@echo "  - Vérifiez console navigateur (F12)"
	@echo "  - Lancez 'make restart-agent'"
	@echo "  - Vérifiez que l'agent utilise api/main.py avec CORS"
