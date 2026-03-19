#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
# CapeConnect Services — One-Shot GitHub + Vercel Deploy Script
# Run this ONCE from inside the extracted tarball directory
# Prerequisites: git, gh CLI (or ssh key for GitHub)
# ═══════════════════════════════════════════════════════════════
set -e

echo "🏔️  CapeConnect Services — Deploy Script"
echo "==========================================="

# 1. Create GitHub repo and push
echo ""
echo "📦 Step 1: Pushing to GitHub..."
if command -v gh &>/dev/null; then
  gh repo create 220631948/capeconnect-services \
    --public \
    --source=. \
    --remote=origin \
    --push \
    --description "Cape Town micro-service marketplace — Next.js 15 + Supabase + Stripe"
  echo "✅ GitHub repo created and pushed"
else
  echo "  gh CLI not found — using git directly"
  git remote add origin git@github.com:220631948/capeconnect-services.git 2>/dev/null || \
    git remote set-url origin git@github.com:220631948/capeconnect-services.git
  git push -u origin main
  echo "✅ Pushed to existing GitHub repo"
fi

# 2. Print Vercel env vars to add
echo ""
echo "🔧 Step 2: Add these env vars in Vercel Dashboard"
echo "   → https://vercel.com/ferdi-davids-projects/cape-connect/settings/environment-variables"
echo ""
echo "   REQUIRED (app won't start without these):"
echo "   ┌─────────────────────────────────────────────────────────────────────────────┐"
echo "   │ NEXT_PUBLIC_SUPABASE_URL          = https://tkaoaxftjubpbqzsgjmg.supabase.co│"
echo "   │ NEXT_PUBLIC_SUPABASE_ANON_KEY     = <Supabase dashboard → API Settings>     │"
echo "   │ SUPABASE_SERVICE_ROLE_KEY         = <Supabase dashboard → API Settings>     │"
echo "   │ NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = pk_test_... <Clerk dashboard>           │"
echo "   │ CLERK_SECRET_KEY                  = sk_test_... <Clerk dashboard>           │"
echo "   │ STRIPE_SECRET_KEY                 = sk_test_... <Stripe dashboard TEST ONLY>│"
echo "   │ NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY= pk_test_... <Stripe dashboard>          │"
echo "   │ STRIPE_WEBHOOK_SECRET             = whsec_... <after Step 3 below>          │"
echo "   └─────────────────────────────────────────────────────────────────────────────┘"
echo ""
echo "   OPTIONAL (features degrade gracefully without):"
echo "   ┌─────────────────────────────────────────────────────────────────────────────┐"
echo "   │ ESKOMSEPUSH_API_KEY               = <eskomsepush.gumroad.com/l/api>         │"
echo "   │ NEXT_PUBLIC_SENTRY_DSN            = <sentry.io → project → DSN>             │"
echo "   │ SENTRY_ORG                        = ferdi   ← your org slug                 │"
echo "   │ SENTRY_PROJECT                    = capeconnect-services                    │"
echo "   └─────────────────────────────────────────────────────────────────────────────┘"

# 3. Stripe webhook registration
echo ""
echo "💳 Step 3: Register Stripe Webhook"
echo "   → https://dashboard.stripe.com/test/webhooks/create"
echo "   Endpoint URL: https://cape-connect-alpha.vercel.app/api/webhooks/stripe"
echo "   Events to listen for:"
echo "     • checkout.session.completed"
echo "     • customer.subscription.created"
echo "     • customer.subscription.updated"
echo "     • customer.subscription.deleted"
echo "     • invoice.payment_succeeded"
echo "     • invoice.payment_failed"
echo "     • payment_intent.succeeded"
echo "     • payment_intent.payment_failed"
echo "   Copy the webhook signing secret → paste as STRIPE_WEBHOOK_SECRET in Vercel"

# 4. Clerk JWT config
echo ""
echo "🔐 Step 4: Configure Clerk JWT for Supabase RLS"
echo "   → https://dashboard.clerk.com → JWT Templates → New template"
echo "   Template name: supabase"
echo "   Claims: { \"org_id\": \"{{org.id}}\" }"
echo "   → Copy the signing key"
echo "   → Supabase dashboard → Authentication → JWT Settings → paste key"

# 5. Done
echo ""
echo "🎉 Once env vars are saved, Vercel will auto-redeploy."
echo "   Production URL: https://cape-connect-alpha.vercel.app"
echo ""
echo "🧪 Test Stripe payments with card: 4242 4242 4242 4242 | any future date | any CVC"
