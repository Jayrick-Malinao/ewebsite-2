#!/usr/bin/env bash
# Read-only checks for the login setup in ewebsite-2 (Next.js) and EWebsite (Laravel).
# Changes nothing. Secret values are never printed.

NEXT_DIR="/c/laragon/www/ewebsite-2"
LARA_DIR="/c/laragon/www/EWebsite"

ok()   { echo "  [OK]    $1"; }
miss() { echo "  [MISS]  $1"; }
warn() { echo "  [CHECK] $1"; }

echo "== 1. ewebsite-2 login files =="
for f in \
  src/app/login/page.tsx \
  src/components/auth/LoginForm.tsx \
  src/styles/login.css \
  src/app/api/auth/login/route.ts \
  src/app/api/auth/logout/route.ts \
  src/proxy.ts \
  src/lib/session.ts \
  src/lib/roles.ts \
  src/lib/auth.ts \
  src/lib/db.ts; do
  if [ -f "$NEXT_DIR/$f" ]; then ok "$f"; else miss "$f"; fi
done

echo
echo "== 2. SESSION_SECRET (value is not shown) =="
ENV_FILE=""
for e in .env.local .env; do
  if [ -f "$NEXT_DIR/$e" ] && grep -q '^SESSION_SECRET=.\+' "$NEXT_DIR/$e"; then
    ENV_FILE="$e"; break
  fi
done
if [ -n "$ENV_FILE" ]; then ok "SESSION_SECRET is set in $ENV_FILE"; else miss "SESSION_SECRET is not set in .env.local or .env"; fi

echo
echo "== 3. Required npm packages =="
cd "$NEXT_DIR" || exit 1
for p in jose mysql2 @lottiefiles/dotlottie-react; do
  if [ -d "node_modules/$p" ]; then ok "$p"; else miss "$p  (run: npm install $p)"; fi
done

echo
echo "== 4. TypeScript check (login-related errors only) =="
TSC_OUT=$(npx tsc --noEmit 2>&1)
if [ $? -eq 0 ]; then
  ok "tsc --noEmit passed"
else
  echo "$TSC_OUT" | head -n 30
  warn "tsc reported errors (first 30 lines shown above)"
fi

echo
echo "== 5. EWebsite (Laravel) login files =="
for f in \
  app/Http/Controllers/Auth/LoginController.php \
  app/Http/Middleware/RoleMiddleware.php \
  app/Services/AuditLogService.php \
  app/Models/User.php \
  resources/views/auth/login.blade.php \
  tests/Feature/RememberMeAuthenticationTest.php; do
  if [ -f "$LARA_DIR/$f" ]; then ok "$f"; else miss "$f"; fi
done

echo
echo "== 6. Login-related Laravel routes =="
if [ -f "$LARA_DIR/routes/web.php" ]; then
  grep -n "login\|logout" "$LARA_DIR/routes/web.php"
else
  miss "routes/web.php"
fi

echo
echo "Done. Send me any [MISS] or [CHECK] lines, or the first error from section 4."
