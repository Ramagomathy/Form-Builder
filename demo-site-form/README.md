# Chase Bank - Frontend Application

A modern banking application frontend built with React, TypeScript, and mock data services, inspired by JPMorgan Chase & Co.

## 🏦 Features

### Content Pages

1. **Home** (`/`)
   - Hero section with branding
   - Quick access to all services
   - Key features showcase
   - Data-driven from local content (`src/content/siteContent.ts`)

2. **About** (`/about`)
   - Company story and mission
   - Statistics and milestones
   - Leadership team showcase
   - Core values

3. **Services** (`/services`)
   - Detailed service descriptions
   - Feature checklists
   - Direct links to forms
   - Call-to-action section

4. **Contact** (`/contact`)
   - Contact form with validation
   - Company contact information
   - Business hours
   - Emergency support info

### Developer Tools

1. **Form Builder** (`/form-builder`)
   - View and manage all forms
   - Explore form JSON structure
   - Test form submissions
   - Preview form data

2. **Analytics Dashboard** (`/analytics`)
   - View form interaction analytics
   - Track focus, blur, and change events
   - Monitor form completion rates
   - Export analytics data

3. **Form to HTML Converter** (`/form-converter`)
   - Convert forms to HTML
   - Multiple export formats
   - Theme customization
   - Download as HTML files
   - Live preview

### Banking Services (Forms)

1. **Check Balance** (`/check-balance`)
   - View individual account balance
   - View all accounts at once
   - Real-time balance display with mock data

2. **Apply for Loan** (`/apply-loan`)
   - Multiple loan types (Personal, Home, Auto, Business)
   - Instant approval/pending status
   - Interest rate calculation
   - Monthly payment estimation

3. **Transfer Funds** (`/transfer`)
   - Transfer between accounts
   - External account transfers
   - Transaction confirmation
   - Success/failure notifications

4. **Open Account** (`/open-account`)
   - Open checking or savings account
   - Instant account number generation
   - Account approval confirmation

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Header.tsx      # Navigation header
│   ├── Header.css
│   ├── Card.tsx        # Reusable card component
│   └── Card.css
├── pages/              # Page components
│   ├── Home.tsx        # Landing page
│   ├── Home.css
│   ├── About.tsx       # About page
│   ├── Services.tsx    # Services page
│   ├── Contact.tsx     # Contact page
│   ├── ContentPages.css # Shared content page styles
│   ├── CheckBalance.tsx # Check balance form
│   ├── ApplyLoan.tsx   # Loan application form
│   ├── TransferFunds.tsx # Transfer form
│   ├── OpenAccount.tsx # Account opening form
│   ├── FormBuilder.tsx # Form builder tool
│   ├── Analytics.tsx   # Analytics dashboard
│   ├── FormConverter.tsx # Form to HTML converter
│   └── FormPages.css   # Shared form styles
├── data/               # Separated data files
│   ├── servicesData.ts # Services information
│   ├── featuresData.ts # Features list
│   └── companyData.ts  # Company info, team, contact
├── services/           # Business logic
│   ├── bankingService.ts # Mock API services
│   └── analyticsService.ts # Analytics SDK integration
├── content/            # Local page content
│   └── siteContent.ts  # All page copy (no CMS)
├── hooks/              # Custom hooks
│   └── useSiteContent.ts # Reads local page content
├── mocks/              # Mock data
│   ├── accountData.ts  # Account mock data
│   └── formMocks.ts    # Form definitions
├── utils/              # Utility functions
│   └── formToHtmlConverter.ts # Form to HTML converter
├── components/         # Reusable UI components
│   ├── FormRenderer.tsx # Dynamic form renderer
│   ├── LoadingSpinner.tsx
│   └── ErrorMessage.tsx
├── types/              # TypeScript interfaces
│   └── index.ts
├── App.tsx             # Main app with routing
├── App.css
├── index.css
└── main.tsx
```

## 🚀 Getting Started

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Usage

1. Navigate to `http://localhost:5173`
2. Use the navigation menu to access different banking services
3. Fill out forms and submit to see mock responses
4. All data is simulated with realistic delays

## 🎨 Design

- **Color Scheme:** Chase Blue (#117ACA)
- **Typography:** System fonts for optimal performance
- **Layout:** Responsive grid system
- **Components:** Modular and reusable

## 📝 Mock Data

The application uses mock data services that simulate real banking operations:

- **Account Data:** 3 pre-configured accounts (Checking, Savings, Credit Card)
- **Loan Approval:** Based on credit score and income
- **Transfer Validation:** Checks account balance
- **Account Creation:** Generates random account numbers

### Mock Accounts

```
Checking: ****1234 - $15,248.67
Savings:  ****5678 - $45,789.32
Credit Card: ****9012 - -$2,341.50 (Available: $7,658.50)
```

## 🔧 Technology Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **React Router** - Navigation
- **Vite** - Build tool
- **CSS3** - Styling
- **Form Builder SDK** - Advanced form analytics and submission
- **Axios** - HTTP client

## 📋 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🌟 Key Features

✅ No authentication required - simple page layout  
✅ Content pages (About, Services, Contact)  
✅ Multiple form options with validation  
✅ Mock data services with realistic delays  
✅ **Separated data files** for easy maintenance  
✅ **Form analytics tracking** with advanced SDK integration  
✅ **Form to HTML converter** for export and documentation  
✅ **Dynamic form rendering** from JSON definitions  
✅ Local static page content in `src/content/siteContent.ts`  
✅ Separated components and mocks  
✅ Professional Chase-inspired design  
✅ Fully responsive layout  
✅ TypeScript for type safety  
✅ Clean and maintainable code structure  

## 📊 Data Organization

All data is separated into dedicated files for easy maintenance:

### `/content` Directory

- **siteContent.ts** - All page copy: services, features, team members,
  company info and contact details. One typed export per page, read through the
  `useSiteContent(pageKey)` hook. Edit this file to change page content.

### `/data` Directory

- **servicesData.ts** - Service definitions with features, icons, colors
- **featuresData.ts** - Feature list for home page
- **companyData.ts** - Company info, team members, contact details

### `/mocks` Directory

- **accountData.ts** - Mock account data
- **formMocks.ts** - Complete form definitions with analytics config

### `/utils` Directory

- **formToHtmlConverter.ts** - Utilities to convert forms to HTML

### Benefits of Separated Data

✓ Easy to update content without touching components  
✓ Centralized data management  
✓ Reusable across multiple components  
✓ Type-safe with TypeScript interfaces  

## 🎯 Form Features

### Check Balance
- Select specific account or view all
- Display current and available balance
- Show account details

### Apply Loan
- Choose loan type and amount
- Enter financial information
- Get instant approval/pending status
- View interest rate and monthly payment

### Transfer Funds
- Select from and to accounts
- Enter transfer amount
- Add optional description
- Get transaction confirmation

### Open Account
- Choose account type
- Enter personal information
- Set initial deposit
- Receive account number

## 🛠️ Developer Tools

### Form Builder (`/form-builder`)

Access all forms in the application:
- View complete form structure
- Explore JSON definitions
- Test form submissions
- Preview form metadata

### Analytics Dashboard (`/analytics`)

Monitor form interactions:
- **Total Events Tracked** - Count all user interactions
- **Event Breakdown** - Focus, blur, and change events
- **Unique Forms & Fields** - Track which forms are used most
- **Recent Events** - Real-time event monitoring
- **Export Analytics** - Download data as JSON
- **Clear Data** - Reset analytics for testing

### Form to HTML Converter (`/form-converter`)

Convert forms to various HTML formats:

**Features:**
- **Full Form HTML** - Complete form with tags and styling
- **Static HTML** - Content only, no form tags
- **Submitted Data Display** - Formatted submission output
- **Theme Options** - Default, Modern, or Minimal themes
- **Live Preview** - See output in real-time
- **Copy to Clipboard** - Quick HTML export
- **Download Files** - Export as `.html` files

**Use Cases:**
- 📧 Email confirmation templates
- 📄 PDF generation
- 🌐 Static site export
- 📝 Documentation
- 💾 Data archival

**Example:**
```typescript
import { formToHTML, downloadFormAsHTML } from './utils/formToHtmlConverter';
import { contactUsForm } from './mocks/formMocks';

// Convert to HTML
const html = formToHTML(contactUsForm, {
  includeStyles: true,
  theme: 'modern'
});

// Download as file
downloadFormAsHTML(contactUsForm, 'contact-form.html');
```

## 📊 Analytics Integration

All forms include advanced analytics tracking:

- **Field Focus Events** - Track when users enter fields
- **Field Blur Events** - Monitor when users leave fields
- **Change Events** - Capture user input
- **Form Completion Time** - Measure how long forms take
- **Submission Data** - Track successful submissions

Analytics are powered by the `form-builder-sdk`.

## 🔒 Security Note

This is a frontend demo application with mock data. In production:
- Implement proper backend API
- Add authentication and authorization
- Use secure HTTPS connections
- Encrypt sensitive data
- Add fraud detection
- Implement audit logging

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📚 Documentation

- [Analytics SDK Integration](./ANALYTICS_SDK_INTEGRATION.md) - How analytics tracking works
- [Form Submission Integration](./FORM_SUBMISSION_INTEGRATION.md) - Form submission flow
- [Contact Form Integration](./CONTACT_FORM_INTEGRATION.md) - Contact form specifics
- [SDK Integration Complete](./SDK_INTEGRATION_COMPLETE.md) - Complete SDK overview
- [Form to HTML Converter](./FORM_TO_HTML_CONVERTER.md) - Converter documentation
- [Local Content](./INTEGRATION_COMPLETE.md) - How local page content is wired up

## 🎯 Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Edit Page Content (Optional)
Page copy is local - no CMS and no environment variables required. Edit:
```
src/content/siteContent.ts
```

### 3. Start Development Server
```bash
npm run dev
```

### 4. Access the Application
- **Home**: http://localhost:5173
- **Forms**: `/check-balance`, `/apply-loan`, `/transfer`, `/open-account`
- **Content**: `/about`, `/services`, `/contact`
- **Tools**: `/form-builder`, `/analytics`, `/form-converter`

## 📄 License

MIT

---

Built with ⚡ by React + TypeScript + Vite
