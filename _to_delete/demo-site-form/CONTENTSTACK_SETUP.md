# Contentstack Content Model Design

This document outlines how to structure your Contentstack content types and entries for the Chase Banking Application.

## 📋 Content Types Overview

1. **Service** - Banking services (Check Balance, Apply Loan, etc.)
2. **Feature** - Features for "Why Choose Us" section
3. **Team Member** - Leadership team members
4. **Company Info** - Company details (singleton)
5. **Contact Info** - Contact details (singleton)
6. **Page Content** - Reusable page content blocks

---

## 1️⃣ Service Content Type

**UID:** `service`
**Title:** Service

### Fields:

| Field Name | Field Type | UID | Required | Description |
|------------|-----------|-----|----------|-------------|
| Title | Single Line Textbox | `title` | ✓ | Service title (e.g., "Check Balance") |
| Description | Multi Line Textbox | `description` | ✓ | Short description |
| Service ID | Single Line Textbox | `service_id` | ✓ | Unique identifier (e.g., "check-balance") |
| Icon Type | Select | `icon_type` | ✓ | Options: balance, loan, transfer, account |
| Color | Single Line Textbox | `color` | ✓ | Hex color code (e.g., "#10b981") |
| Link | Single Line Textbox | `link` | ✓ | Route path (e.g., "/check-balance") |
| Features | Multiple | `features` | ✓ | List of feature strings |
| Order | Number | `order` |  | Display order |
| Is Active | Boolean | `is_active` | ✓ | Show/hide service |

### Sample Entry:

```json
{
  "title": "Check Balance",
  "description": "View your account balances and transaction history",
  "service_id": "check-balance",
  "icon_type": "balance",
  "color": "#10b981",
  "link": "/check-balance",
  "features": [
    "View individual account balance",
    "Check all accounts at once",
    "Real-time balance updates",
    "Transaction history",
    "Export account statements"
  ],
  "order": 1,
  "is_active": true
}
```

---

## 2️⃣ Feature Content Type

**UID:** `feature`
**Title:** Feature

### Fields:

| Field Name | Field Type | UID | Required | Description |
|------------|-----------|-----|----------|-------------|
| Title | Single Line Textbox | `title` | ✓ | Feature title |
| Description | Multi Line Textbox | `description` | ✓ | Feature description |
| Feature ID | Single Line Textbox | `feature_id` | ✓ | Unique identifier |
| Icon | Single Line Textbox | `icon` | ✓ | Icon character or emoji |
| Order | Number | `order` |  | Display order |
| Is Active | Boolean | `is_active` | ✓ | Show/hide feature |

### Sample Entry:

```json
{
  "title": "24/7 Online Banking",
  "description": "Access your accounts anytime, anywhere",
  "feature_id": "online-banking",
  "icon": "✓",
  "order": 1,
  "is_active": true
}
```

---

## 3️⃣ Team Member Content Type

**UID:** `team_member`
**Title:** Team Member

### Fields:

| Field Name | Field Type | UID | Required | Description |
|------------|-----------|-----|----------|-------------|
| Name | Single Line Textbox | `name` | ✓ | Full name |
| Position | Single Line Textbox | `position` | ✓ | Job title |
| Bio | Multi Line Textbox | `bio` | ✓ | Short biography |
| Photo | File | `photo` | ✓ | Profile photo |
| Order | Number | `order` |  | Display order |
| Is Active | Boolean | `is_active` | ✓ | Show/hide member |

### Sample Entry:

```json
{
  "name": "John Smith",
  "position": "Chief Executive Officer",
  "bio": "Leading Chase Bank with over 25 years of banking experience",
  "photo": {
    "url": "https://images.contentstack.io/...",
    "title": "john-smith.jpg"
  },
  "order": 1,
  "is_active": true
}
```

---

## 4️⃣ Company Info Content Type (Singleton)

**UID:** `company_info`
**Title:** Company Info
**Singleton:** Yes (only one entry allowed)

### Fields:

| Field Name | Field Type | UID | Required | Description |
|------------|-----------|-----|----------|-------------|
| Company Name | Single Line Textbox | `company_name` | ✓ | Company name |
| Tagline | Single Line Textbox | `tagline` | ✓ | Company tagline |
| Description | Multi Line Textbox | `description` | ✓ | Company description |
| Founded | Single Line Textbox | `founded` | ✓ | Year founded |
| Headquarters | Single Line Textbox | `headquarters` | ✓ | HQ location |
| Employees | Single Line Textbox | `employees` | ✓ | Employee count |
| Customers | Single Line Textbox | `customers` | ✓ | Customer count |
| Logo | File | `logo` |  | Company logo |

### Sample Entry:

```json
{
  "company_name": "Chase Bank",
  "tagline": "Your trusted financial partner",
  "description": "Chase Bank has been serving customers for over 100 years...",
  "founded": "1924",
  "headquarters": "New York, NY",
  "employees": "250,000+",
  "customers": "60 million+",
  "logo": {
    "url": "https://images.contentstack.io/...",
    "title": "chase-logo.svg"
  }
}
```

---

## 5️⃣ Contact Info Content Type (Singleton)

**UID:** `contact_info`
**Title:** Contact Info
**Singleton:** Yes

### Fields:

| Field Name | Field Type | UID | Required | Description |
|------------|-----------|-----|----------|-------------|
| Phone | Single Line Textbox | `phone` | ✓ | Main phone number |
| Email | Single Line Textbox | `email` | ✓ | Support email |
| Address | Multi Line Textbox | `address` | ✓ | Physical address |
| Business Hours | Multi Line Textbox | `hours` | ✓ | Operating hours |
| Emergency Phone | Single Line Textbox | `emergency_phone` |  | 24/7 emergency number |
| Map Embed | Multi Line Textbox | `map_embed` |  | Google Maps iframe |

### Sample Entry:

```json
{
  "phone": "1-800-CHASE-00 (1-800-242-7300)",
  "email": "support@chase.com",
  "address": "270 Park Avenue, New York, NY 10017",
  "hours": "Monday - Friday: 8:00 AM - 8:00 PM EST\nSaturday - Sunday: 9:00 AM - 5:00 PM EST",
  "emergency_phone": "1-800-935-9935"
}
```

---

## 6️⃣ Page Content Content Type

**UID:** `page_content`
**Title:** Page Content

### Fields:

| Field Name | Field Type | UID | Required | Description |
|------------|-----------|-----|----------|-------------|
| Page ID | Single Line Textbox | `page_id` | ✓ | Unique page identifier |
| Hero Title | Single Line Textbox | `hero_title` |  | Hero section title |
| Hero Subtitle | Single Line Textbox | `hero_subtitle` |  | Hero section subtitle |
| Hero Image | File | `hero_image` |  | Hero background image |
| Content Blocks | Modular Blocks | `content_blocks` |  | Flexible content sections |

### Modular Blocks:

1. **Text Block**
   - Title (Single Line)
   - Content (Rich Text Editor)

2. **CTA Block**
   - Title (Single Line)
   - Description (Multi Line)
   - Button Text (Single Line)
   - Button Link (Single Line)

3. **Stats Block**
   - Stats (Multiple): Label + Value

---

## 🔗 Content Type Relationships

### Reference Fields (Optional Enhancement):

1. **Home Page Content Type**
   - Featured Services (Reference → Service, Multiple)
   - Featured Features (Reference → Feature, Multiple)

2. **About Page Content Type**
   - Company Info (Reference → Company Info, Single)
   - Team Members (Reference → Team Member, Multiple)

---

## 📝 Entry Structure

### Folder Organization in Contentstack:

```
📁 Content
  📂 Services (4 entries)
    - Check Balance
    - Apply for Loan
    - Transfer Funds
    - Open Account
  
  📂 Features (6 entries)
    - 24/7 Online Banking
    - Secure Transactions
    - Instant Approvals
    - Low Fees
    - Mobile App
    - Customer Support
  
  📂 Team (4 entries)
    - John Smith
    - Sarah Johnson
    - Michael Chen
    - Emily Rodriguez
  
  📂 Company (1 singleton)
    - Company Info
  
  📂 Contact (1 singleton)
    - Contact Info
```

---

## 🎯 Content Model Best Practices

### 1. **Use Workflows**
- Draft → In Review → Published
- Helps manage content approval

### 2. **Use Environments**
- Development
- Staging  
- Production

### 3. **Enable Localization** (if needed)
- Add language-specific content
- en-us, es, fr, etc.

### 4. **Use Tags**
- Tag services: "banking", "online", "mobile"
- Tag features: "security", "convenience"
- Easier filtering and organization

### 5. **Add Validation Rules**
- Color field: regex for hex codes `^#([A-Fa-f0-9]{6})$`
- Email field: email validation
- Phone field: phone number format

### 6. **Use JSON RTE for Rich Content**
- Better for structured content
- Easier to parse in frontend

---

## 🔧 Field Configuration Details

### Select Field Options:

**Icon Type (for Services):**
```json
{
  "choices": [
    { "value": "balance", "text": "Balance/Account Icon" },
    { "value": "loan", "text": "Loan/Money Icon" },
    { "value": "transfer", "text": "Transfer/Arrow Icon" },
    { "value": "account", "text": "Account/Plus Icon" }
  ]
}
```

### Multiple Field Configuration:

**Features (in Service):**
- Display Name: Features
- Maximum Instances: 10
- Minimum Instances: 1

---

## 📊 Content Delivery API Response Example

### Fetching All Services:

```javascript
// Query
Stack.ContentType('service')
  .Query()
  .where('is_active', true)
  .ascending('order')
  .toJSON()
  .find()

// Response
{
  "entries": [
    {
      "title": "Check Balance",
      "description": "View your account balances...",
      "service_id": "check-balance",
      "icon_type": "balance",
      "color": "#10b981",
      "link": "/check-balance",
      "features": ["View individual account balance", ...],
      "order": 1,
      "is_active": true,
      "uid": "blt123...",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

## 🚀 Implementation Steps

### Step 1: Create Content Types
1. Log into Contentstack
2. Go to Content Models
3. Create each content type listed above
4. Add all fields with proper validation

### Step 2: Create Entries
1. Go to Entries
2. Create entries for each content type
3. Fill in all required fields
4. Publish entries

### Step 3: Get API Credentials
1. Go to Settings → Tokens
2. Create Delivery Token
3. Note down:
   - API Key
   - Delivery Token
   - Environment
   - Region

### Step 4: Update Frontend
1. Install Contentstack SDK: `npm install contentstack`
2. Create Contentstack config
3. Replace data files with API calls
4. Add loading states
5. Add error handling

---

## 🔐 Environment Variables

Create `.env` file:

```env
VITE_CONTENTSTACK_API_KEY=your_api_key
VITE_CONTENTSTACK_DELIVERY_TOKEN=your_delivery_token
VITE_CONTENTSTACK_ENVIRONMENT=production
VITE_CONTENTSTACK_REGION=us
```

---

## 📱 Migration Strategy

### Phase 1: Setup (Week 1)
- Create content types in Contentstack
- Create initial entries
- Test content delivery API

### Phase 2: Integration (Week 2)
- Create Contentstack service layer
- Replace services data with API calls
- Add loading/error states

### Phase 3: Complete Migration (Week 3)
- Replace features data
- Replace company data
- Replace contact data
- Test thoroughly

### Phase 4: Enhancement (Week 4)
- Add content preview
- Implement caching
- Add incremental static regeneration
- Performance optimization

---

## 💡 Tips for Content Editors

### Creating New Service:
1. Go to Entries → Service
2. Click "Add Entry"
3. Fill in all fields:
   - Title: Display name
   - Service ID: lowercase-with-hyphens
   - Color: Use hex color picker
   - Features: Click "Add" for each feature
4. Set Order number
5. Enable "Is Active"
6. Save and Publish

### Updating Company Info:
1. Go to Entries → Company Info
2. Edit existing entry (singleton)
3. Update fields as needed
4. Save and Publish

---

## 🎨 Content Guidelines

### Writing Services:
- **Title**: 2-4 words, action-oriented
- **Description**: 10-15 words, benefit-focused
- **Features**: 5-7 bullet points, specific benefits

### Writing Features:
- **Title**: 3-5 words, clear benefit
- **Description**: 8-12 words, explain the value

### Team Bios:
- **Length**: 50-100 characters
- **Tone**: Professional but friendly
- **Focus**: Experience and role

---

This content model design gives you:
✅ Flexible content management
✅ Easy to update without code changes
✅ Scalable for future growth
✅ Type-safe with TypeScript
✅ SEO-friendly structure
✅ Multi-language ready

