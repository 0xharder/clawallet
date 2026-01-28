# Deploy clawallet to Vercel

## Prerequisites
1. Vercel account (sign up at https://vercel.com)
2. Git installed on your system

## Option 1: Deploy via Vercel CLI (Recommended)

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Login to Vercel
```bash
vercel login
```

### Step 3: Deploy
```bash
# From the project directory
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? Select your account
# - Link to existing project? No
# - What's your project's name? clawallet
# - In which directory is your code located? ./
# - Want to override the settings? No
```

### Step 4: Deploy to Production
```bash
vercel --prod
```

## Option 2: Deploy via Vercel Dashboard (Easiest)

### Step 1: Initialize Git Repository
```bash
git init
git add .
git commit -m "Initial commit - clawallet"
```

### Step 2: Push to GitHub
1. Create a new repository on GitHub: https://github.com/new
2. Name it: `clawallet`
3. Don't initialize with README (we already have code)
4. Copy the commands shown and run:

```bash
git remote add origin https://github.com/YOUR_USERNAME/clawallet.git
git branch -M main
git push -u origin main
```

### Step 3: Import to Vercel
1. Go to https://vercel.com/new
2. Click "Import Git Repository"
3. Select your `clawallet` repository
4. Configure project:
   - **Framework Preset:** Next.js
   - **Root Directory:** ./
   - **Build Command:** `npm run build`
   - **Output Directory:** .next
   - **Install Command:** `npm install`

5. Add Environment Variables (if needed):
   - `NEXT_PUBLIC_HELIUS_API_KEY` (optional)
   - `NEXT_PUBLIC_SOLANA_RPC_URL` (optional)

6. Click "Deploy"

## Option 3: Deploy via Vercel GitHub Integration (Best for Continuous Deployment)

### Step 1: Connect GitHub to Vercel
1. Go to https://vercel.com
2. Click "Add New..." → "Project"
3. Click "Import Git Repository"
4. Authorize Vercel to access your GitHub

### Step 2: Select Repository
1. Find and select `clawallet`
2. Click "Import"

### Step 3: Configure & Deploy
1. Vercel will auto-detect Next.js
2. Keep default settings
3. Click "Deploy"

### Step 4: Automatic Deployments
- Every push to `main` branch = Production deployment
- Every push to other branches = Preview deployment

## Post-Deployment

### Custom Domain (Optional)
1. Go to your project settings in Vercel
2. Click "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions

### Environment Variables
1. Go to project settings
2. Click "Environment Variables"
3. Add any required variables
4. Redeploy for changes to take effect

## Verify Deployment

After deployment, your app will be available at:
- `https://clawallet.vercel.app` (or your custom domain)
- Preview URLs for each deployment

## Troubleshooting

### Build Fails
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Test build locally: `npm run build`

### Environment Variables
- Make sure all required env vars are set in Vercel
- Prefix client-side vars with `NEXT_PUBLIC_`

### API Routes Not Working
- Ensure API routes are in `app/api/` directory
- Check function logs in Vercel dashboard

## Quick Commands Reference

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy to preview
vercel

# Deploy to production
vercel --prod

# Check deployment status
vercel ls

# View logs
vercel logs

# Pull environment variables
vercel env pull
```

## Notes

- First deployment may take 2-3 minutes
- Subsequent deployments are faster (30-60 seconds)
- Vercel provides automatic HTTPS
- Free tier includes:
  - Unlimited deployments
  - 100GB bandwidth/month
  - Automatic SSL
  - Global CDN

## Support

- Vercel Docs: https://vercel.com/docs
- Next.js Deployment: https://nextjs.org/docs/deployment
- Vercel Discord: https://vercel.com/discord
