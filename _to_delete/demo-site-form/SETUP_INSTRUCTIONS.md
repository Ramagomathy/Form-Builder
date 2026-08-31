# 🚀 Contentstack Setup - Quick Start Guide

Follow these steps to integrate Contentstack CMS with your Chase Banking App.

---

## Step 1: Create Environment File

1. Copy the `env.template` file
2. Rename it to `.env`
3. Fill in your Contentstack credentials:

```env
VITE_CONTENTSTACK_API_KEY=blt1234567890abcdef
VITE_CONTENTSTACK_DELIVERY_TOKEN=cs1234567890abcdef
CONTENTSTACK_MANAGEMENT_TOKEN=cs9876543210fedcba
VITE_CONTENTSTACK_ENVIRONMENT=development
VITE_CONTENTSTACK_REGION=us
```

**Where to find these values:**
- Log into [Contentstack](https://app.contentstack.com/)
- **API Key**: Settings → Stack → API Key
- **Delivery Token**: Settings → Tokens → Delivery Token (Create if needed)
- **Management Token**: Settings → Tokens → Management Token (For scripts only)
- **Environment**: The environment name you created (e.g., "development")
- **Region**: Check your stack URL (us, eu, azure-na, or gcp-na)

---

## Step 2: Install Dependencies

```bash
npm install
```

---

## Step 3: Populate Contentstack

Run the script to create content types and populate data:

```bash
node src/scripts/populateContent.js
```

**Expected output:**
```
🚀 Setting up Contentstack...

📦 Creating content types...

  ✅ Created "Service"
  ✅ Created "Feature"
  ✅ Created "Team Member"
  ✅ Created "Company Info"
  ✅ Created "Contact Info"
  ✅ Created "Page Content"

📝 Populating content entries...

Creating Service entries...
  ✅ Created entry: "Check Balance"
  📤 Published entry: "Check Balance"
  ✅ Created entry: "Apply for Loan"
  📤 Published entry: "Apply for Loan"
  ... (more entries)

🎉 Contentstack setup complete!
```

---

## Step 4: Start Development Server

```bash
npm run dev
```

Open your browser to `http://localhost:5173`

Your app should now fetch content from Contentstack! 🎉

---

## ✅ Verification Checklist

- [ ] `.env` file created with correct credentials
- [ ] All environment variables start with `VITE_` (except CONTENTSTACK_MANAGEMENT_TOKEN)
- [ ] `populateContent.js` script ran successfully
- [ ] Content is visible in Contentstack dashboard
- [ ] All entries are **Published** (not just Draft)
- [ ] Development server is running
- [ ] Homepage displays services and features
- [ ] No console errors in browser

---

## 🔧 If Something Goes Wrong

### Script Fails
```bash
# Check your management token
# Make sure CONTENTSTACK_MANAGEMENT_TOKEN is set in .env

# Try running again (script is idempotent - safe to re-run)
node src/scripts/populateContent.js
```

### App Shows "Failed to load content"
```bash
# 1. Check .env file exists and has correct values
# 2. Verify environment variables start with VITE_
# 3. Restart dev server
npm run dev
```

### Content Not Appearing
1. Open Contentstack dashboard
2. Go to **Entries** → Select a content type
3. Verify entries exist
4. Check if entries are **Published** (green status)
5. Click "Publish" if they're in Draft state

---

## 📚 Next Steps

- Read the [Integration Guide](./CONTENTSTACK_INTEGRATION_GUIDE.md) for detailed docs
- Check [Content Model Setup](./CONTENTSTACK_SETUP.md) for content structure
- See [Integration Details](./CONTENTSTACK_INTEGRATION.md) for implementation guide

---

## 🎯 Quick Commands

```bash
# Start development
npm run dev

# Build for production
npm run build

# Populate Contentstack (can run multiple times)
node src/scripts/populateContent.js

# Check linting
npm run lint
```

---

## 💡 Pro Tips

1. **Use Environments**: Create separate environments for dev/staging/prod
2. **Run Script Multiple Times**: The script skips existing content
3. **Publish Content**: Content must be published to appear in the app
4. **Check Console**: Open browser console for detailed error messages
5. **Restart Server**: After changing `.env`, restart `npm run dev`

---

## 🆘 Need Help?

1. Check the browser console for errors
2. Verify Contentstack dashboard shows published entries
3. Review the [Troubleshooting section](./CONTENTSTACK_INTEGRATION_GUIDE.md#-troubleshooting)
4. Ensure all environment variables are correct

---

**Happy coding! 🚀**

