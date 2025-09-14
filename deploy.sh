#!/bin/bash

# 🚀 Expenzo Deployment Script
# This script helps deploy your Expenzo app to various platforms

echo "🚀 Expenzo Deployment Script"
echo "=============================="

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📦 Initializing Git repository..."
    git init
    git add .
    git commit -m "Initial commit: Expenzo financial management app"
    echo "✅ Git repository initialized"
fi

# Check if remote origin exists
if ! git remote | grep -q origin; then
    echo "🔗 Please add your GitHub repository URL:"
    echo "git remote add origin https://github.com/YOUR_USERNAME/expenzo.git"
    echo "git branch -M main"
    echo "git push -u origin main"
    echo ""
    echo "After adding the remote, run this script again."
    exit 1
fi

echo "📋 Choose deployment platform:"
echo "1) Vercel (Recommended for full-stack)"
echo "2) Netlify (Frontend only)"
echo "3) Railway (Full-stack with database)"
echo "4) Render (Full-stack)"
echo "5) GitHub Pages (Frontend only)"
echo ""

read -p "Enter your choice (1-5): " choice

case $choice in
    1)
        echo "🚀 Deploying to Vercel..."
        echo "1. Go to https://vercel.com"
        echo "2. Sign up with GitHub"
        echo "3. Click 'New Project'"
        echo "4. Import your Expenzo repository"
        echo "5. Configure build settings:"
        echo "   - Framework Preset: Create React App"
        echo "   - Root Directory: client"
        echo "   - Build Command: npm run build"
        echo "   - Output Directory: build"
        echo ""
        echo "6. Add environment variables:"
        echo "   - REACT_APP_API_URL=https://your-backend-url.vercel.app"
        echo "   - REACT_APP_ENVIRONMENT=production"
        ;;
    2)
        echo "🌐 Deploying to Netlify..."
        echo "1. Go to https://netlify.com"
        echo "2. Sign up with GitHub"
        echo "3. Click 'New site from Git'"
        echo "4. Choose your repository"
        echo "5. Configure build settings:"
        echo "   - Build command: cd client && npm run build"
        echo "   - Publish directory: client/build"
        ;;
    3)
        echo "🚂 Deploying to Railway..."
        echo "1. Go to https://railway.app"
        echo "2. Sign up with GitHub"
        echo "3. Click 'New Project'"
        echo "4. Choose 'Deploy from GitHub repo'"
        echo "5. Select your repository"
        echo "6. Add MongoDB service"
        echo "7. Configure environment variables"
        ;;
    4)
        echo "🎨 Deploying to Render..."
        echo "1. Go to https://render.com"
        echo "2. Sign up with GitHub"
        echo "3. Click 'New Web Service'"
        echo "4. Connect your repository"
        echo "5. Configure:"
        echo "   - Build Command: npm install && cd client && npm install && npm run build"
        echo "   - Start Command: npm start"
        ;;
    5)
        echo "📄 Deploying to GitHub Pages..."
        echo "1. Go to repository Settings"
        echo "2. Scroll to 'Pages' section"
        echo "3. Source: Deploy from a branch"
        echo "4. Branch: gh-pages"
        echo "5. Folder: / (root)"
        echo ""
        echo "Note: This only deploys the frontend. You'll need a separate backend."
        ;;
    *)
        echo "❌ Invalid choice. Please run the script again."
        exit 1
        ;;
esac

echo ""
echo "📱 Mobile Access Instructions:"
echo "=============================="
echo "1. After deployment, your app will be accessible via URL"
echo "2. Open the URL in mobile browser"
echo "3. Look for 'Add to Home Screen' prompt"
echo "4. Or manually: Menu → 'Add to Home Screen'"
echo "5. The app will install like a native app"
echo ""
echo "✅ Your Expenzo app is ready for mobile use!"
echo ""
echo "🔧 Additional Configuration:"
echo "- Set up MongoDB Atlas for database"
echo "- Configure environment variables"
echo "- Test PWA installation on mobile"
echo "- Verify offline functionality"
echo ""
echo "📚 For detailed instructions, see DEPLOYMENT.md"
