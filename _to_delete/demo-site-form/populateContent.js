import "dotenv/config";

const {
  CONTENTSTACK_API_KEY,
  CONTENTSTACK_MANAGEMENT_TOKEN,
  CONTENTSTACK_REGION,
} = process.env;

const REGION_MAP = {
  us: "https://api.contentstack.io",
  eu: "https://eu-api.contentstack.com",
  "azure-na": "https://api-azure-na.contentstack.com",
  "gcp-na": "https://api-na.contentstack.com",
};

const BASE_URL = REGION_MAP[CONTENTSTACK_REGION] || REGION_MAP.us;

async function contentstackFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      api_key: CONTENTSTACK_API_KEY,
      authorization: CONTENTSTACK_MANAGEMENT_TOKEN,
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API Error ${res.status}: ${text}`);
  }

  return res.json();
}

/* ------------------------------
   CONTENT TYPE DEFINITIONS
--------------------------------*/
const contentTypes = [
  {
    title: "Service",
    uid: "service",
    schema: [
      {
        display_name: "Title",
        uid: "title",
        data_type: "text",
        field_metadata: { _default: true },
        mandatory: true,
        unique: false,
      },
      {
        display_name: "Description",
        uid: "description",
        data_type: "text",
        field_metadata: { multiline: true },
      },
      {
        display_name: "Service ID",
        uid: "service_id",
        data_type: "text",
        unique: true,
        mandatory: true,
      },
      {
        display_name: "Icon Type",
        uid: "icon_type",
        data_type: "text",
        display_type: "dropdown",
        field_metadata: {
          description: "Select icon type",
        },
        enum: {
          advanced: false,
          choices: [
            { value: "balance" },
            { value: "transfer" },
            { value: "loan" },
            { value: "card" },
            { value: "settings" },
          ],
        },
      },
      {
        display_name: "Color",
        uid: "color",
        data_type: "text",
      },
      {
        display_name: "Link",
        uid: "link",
        data_type: "text",
      },
      {
        display_name: "Features",
        uid: "features",
        data_type: "text",
        multiple: true,
      },
      {
        display_name: "Order",
        uid: "order",
        data_type: "number",
      },
      {
        display_name: "Is Active",
        uid: "is_active",
        data_type: "boolean",
        default_value: true,
      },
    ],
    options: {
      title: "title",
      is_page: false,
      singleton: false,
    },
  },
  {
    title: "Feature",
    uid: "feature",
    schema: [
      {
        data_type: "text",
        display_name: "Title",
        uid: "title",
        mandatory: true,
      },
      {
        data_type: "text",
        display_name: "Description",
        uid: "description",
        field_metadata: {
        multiline: true,
        },
        mandatory: true,
      },
      {
        data_type: "text",
        display_name: "Feature ID",
        uid: "feature_id",
        mandatory: true,
      },
      { data_type: "text", display_name: "Icon", uid: "icon", mandatory: true },
      { data_type: "number", display_name: "Order", uid: "order" },
      {
        data_type: "boolean",
        display_name: "Is Active",
        uid: "is_active",
        mandatory: true,
      },
    ],
  },
  {
    title: "Team Member",
    uid: "team_member",
    schema: [
      { data_type: "text", display_name: "Name", uid: "name", mandatory: true },
      {
        data_type: "text",
        display_name: "Position",
        uid: "position",
        mandatory: true,
      },
      {
        data_type: "text",
        display_name: "Bio",
        uid: "bio",
        field_metadata: {
        multiline: true,
        },
        mandatory: true,
      },
      {
        data_type: "file",
        display_name: "Photo",
        uid: "photo",
        mandatory: false,
      },
      { data_type: "number", display_name: "Order", uid: "order" },
      {
        data_type: "boolean",
        display_name: "Is Active",
        uid: "is_active",
        mandatory: true,
      },
    ],
  },
  {
    title: "Company Info",
    uid: "company_info",
    singleton: true,
    schema: [
      {
        data_type: "text",
        display_name: "Company Name",
        uid: "company_name",
        mandatory: true,
      },
      {
        data_type: "text",
        display_name: "Tagline",
        uid: "tagline",
        mandatory: true,
      },
      {
        data_type: "text",
        display_name: "Description",
        uid: "description",
        field_metadata: {
        multiline: true,
        },
        mandatory: true,
      },
      {
        data_type: "text",
        display_name: "Founded",
        uid: "founded",
        mandatory: true,
      },
      {
        data_type: "text",
        display_name: "Headquarters",
        uid: "headquarters",
        mandatory: true,
      },
      {
        data_type: "text",
        display_name: "Employees",
        uid: "employees",
        mandatory: true,
      },
      {
        data_type: "text",
        display_name: "Customers",
        uid: "customers",
        mandatory: true,
      },
      { data_type: "file", display_name: "Logo", uid: "logo" },
    ],
  },
  {
    title: "Contact Info",
    uid: "contact_info",
    singleton: true,
    schema: [
      {
        data_type: "text",
        display_name: "Phone",
        uid: "phone",
        mandatory: true,
      },
      {
        data_type: "text",
        display_name: "Email",
        uid: "email",
        mandatory: true,
      },
      {
        data_type: "text",
        display_name: "Address",
        uid: "address",
        field_metadata: {
        multiline: true,
        },
        mandatory: true,
      },
      {
        data_type: "text",
        display_name: "Business Hours",
        uid: "hours",
        field_metadata: {
        multiline: true,
        },
        mandatory: true,
      },
      {
        data_type: "text",
        display_name: "Emergency Phone",
        uid: "emergency_phone",
      },
      {
        data_type: "text",
        display_name: "Map Embed",
        uid: "map_embed",
        field_metadata: {
        multiline: true,
        },
      },
    ],
  },
  {
    title: "Page Content",
    uid: "page_content",
    schema: [
      {
        data_type: "text",
        display_name: "Page ID",
        uid: "page_id",
        mandatory: true,
      },
      { data_type: "text", display_name: "Hero Title", uid: "hero_title" },
      {
        data_type: "text",
        display_name: "Hero Subtitle",
        uid: "hero_subtitle",
      },
      { data_type: "file", display_name: "Hero Image", uid: "hero_image" },
      {
        data_type: "blocks",
        display_name: "Content Blocks",
        uid: "content_blocks",
        multiple: true,
        blocks: [
          {
            title: "Text Block",
            uid: "text_block",
            schema: [
              { data_type: "text", display_name: "Title", uid: "title" },
              {
                data_type: "text",
                display_name: "Content",
                uid: "content",
                field_metadata: {
                  markdown: true,
                  multiline: true,
                },
              },
            ],
          },
          {
            title: "CTA Block",
            uid: "cta_block",
            schema: [
              { data_type: "text", display_name: "Title", uid: "title" },
              {
                data_type: "text",
                display_name: "Description",
                uid: "description",
                field_metadata: {
                multiline: true,
                },
              },
              {
                data_type: "text",
                display_name: "Button Text",
                uid: "button_text",
              },
              {
                data_type: "text",
                display_name: "Button Link",
                uid: "button_link",
              },
            ],
          },
          {
            title: "Stats Block",
            uid: "stats_block",
            schema: [
              {
                data_type: "group",
                display_name: "Stats",
                uid: "stats",
                multiple: true,
                schema: [
                  { data_type: "text", display_name: "Label", uid: "label" },
                  { data_type: "text", display_name: "Value", uid: "value" },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

/* ------------------------------
   CREATE EACH CONTENT TYPE
--------------------------------*/
async function createContentType(ct) {
  try {
    // Check if it already exists
    await contentstackFetch(`/v3/content_types/${ct.uid}`);
    console.log(`  ⏭️  Skipped "${ct.title}" — already exists.`);
    return true;
  } catch {
    try {
      console.log(`  🛠  Creating content type "${ct.title}"...`);
    const res = await contentstackFetch(`/v3/content_types`, {
      method: "POST",
      body: JSON.stringify({ content_type: ct }),
    });
      console.log(`  ✅ Created "${res.content_type.title}"`);
      return true;
    } catch (error) {
      console.error(`  ❌ Failed to create "${ct.title}": ${error.message}`);
      return false;
    }
  }
}

/* ------------------------------
   SAMPLE ENTRIES DATA
--------------------------------*/
const serviceEntries = [
  {
    title: "Check Balance",
    description: "View your account balances and transaction history",
    service_id: "check-balance",
    icon_type: "balance",
    color: "#10b981",
    link: "/check-balance",
    features: [
      "View individual account balance",
      "Check all accounts at once",
      "Real-time balance updates",
      "Transaction history",
      "Export account statements",
    ],
    order: 1,
    is_active: true,
  },
  {
    title: "Apply for Loan",
    description: "Quick and easy loan application process",
    service_id: "apply-loan",
    icon_type: "loan",
    color: "#3b82f6",
    link: "/apply-loan",
    features: [
      "Multiple loan types available",
      "Instant pre-qualification",
      "Competitive interest rates",
      "Flexible repayment terms",
      "Quick approval process",
    ],
    order: 2,
    is_active: true,
  },
  {
    title: "Transfer Funds",
    description: "Transfer money between accounts instantly",
    service_id: "transfer-funds",
    icon_type: "transfer",
    color: "#f59e0b",
    link: "/transfer-funds",
    features: [
      "Instant transfers",
      "Schedule future transfers",
      "Recurring payments",
      "Transfer to external accounts",
      "Transaction tracking",
    ],
    order: 3,
    is_active: true,
  },
  {
    title: "Open Account",
    description: "Open a new account in minutes",
    service_id: "open-account",
    icon_type: "card",
    color: "#8b5cf6",
    link: "/open-account",
    features: [
      "Multiple account types",
      "No minimum deposit",
      "Online account opening",
      "Instant debit card",
      "Free mobile banking",
    ],
    order: 4,
    is_active: true,
  },
];

const featureEntries = [
  {
    title: "24/7 Online Banking",
    description: "Access your accounts anytime, anywhere",
    feature_id: "online-banking",
    icon: "🌐",
    order: 1,
    is_active: true,
  },
  {
    title: "Secure Transactions",
    description: "Bank-level security for all your transactions",
    feature_id: "secure-transactions",
    icon: "🔒",
    order: 2,
    is_active: true,
  },
  {
    title: "Instant Approvals",
    description: "Get approved for loans and credit cards instantly",
    feature_id: "instant-approvals",
    icon: "⚡",
    order: 3,
    is_active: true,
  },
  {
    title: "Low Fees",
    description: "Competitive rates with no hidden charges",
    feature_id: "low-fees",
    icon: "💰",
    order: 4,
    is_active: true,
  },
  {
    title: "Mobile App",
    description: "Full-featured mobile banking app for iOS and Android",
    feature_id: "mobile-app",
    icon: "📱",
    order: 5,
    is_active: true,
  },
  {
    title: "Customer Support",
    description: "Award-winning customer service available 24/7",
    feature_id: "customer-support",
    icon: "💬",
    order: 6,
    is_active: true,
  },
];

const teamMemberEntries = [
  {
    name: "John Smith",
    position: "Chief Executive Officer",
    bio: "Leading Chase Bank with over 25 years of banking experience and a vision for digital innovation",
    photo: null, // Will need to upload images separately
    order: 1,
    is_active: true,
  },
  {
    name: "Sarah Johnson",
    position: "Chief Financial Officer",
    bio: "Expert in financial strategy with 20 years in corporate finance and risk management",
    photo: null,
    order: 2,
    is_active: true,
  },
  {
    name: "Michael Chen",
    position: "Chief Technology Officer",
    bio: "Pioneering banking technology solutions with expertise in fintech and digital transformation",
    photo: null,
    order: 3,
    is_active: true,
  },
  {
    name: "Emily Rodriguez",
    position: "Chief Marketing Officer",
    bio: "Building customer relationships through innovative marketing and brand strategy",
    photo: null,
    order: 4,
    is_active: true,
  },
];

const companyInfoEntry = {
  company_name: "Chase Bank",
  tagline: "Your trusted financial partner",
  description:
    "Chase Bank has been serving customers for over 100 years with a commitment to excellence, innovation, and community support. We provide comprehensive banking services to help you achieve your financial goals.",
  founded: "1924",
  headquarters: "New York, NY",
  employees: "250,000+",
  customers: "60 million+",
  logo: null,
};

const contactInfoEntry = {
  phone: "1-800-CHASE-00 (1-800-242-7300)",
  email: "support@chase.com",
  address: "270 Park Avenue, New York, NY 10017",
  hours:
    "Monday - Friday: 8:00 AM - 8:00 PM EST\nSaturday - Sunday: 9:00 AM - 5:00 PM EST",
  emergency_phone: "1-800-935-9935",
  map_embed: null,
};

/* ------------------------------
   CREATE ENTRIES
--------------------------------*/
async function checkEntryExists(contentTypeUid, uniqueField, uniqueValue) {
  try {
    const query = {};
    query[uniqueField] = uniqueValue;
    
    const res = await contentstackFetch(
      `/v3/content_types/${contentTypeUid}/entries?query=${JSON.stringify(query)}`
    );
    
    return res.entries && res.entries.length > 0 ? res.entries[0] : null;
  } catch (error) {
    return null;
  }
}

async function createEntry(contentTypeUid, entry, uniqueField = null) {
  const entryName = entry.title || entry.name || entry.company_name || entry.page_id || 'Entry';
  
  try {
    // Check if entry already exists
    if (uniqueField && entry[uniqueField]) {
      const existingEntry = await checkEntryExists(contentTypeUid, uniqueField, entry[uniqueField]);
      if (existingEntry) {
        console.log(`  ⏭️  Skipped "${entryName}" — already exists.`);
        return existingEntry;
      }
    }
    
    const res = await contentstackFetch(
      `/v3/content_types/${contentTypeUid}/entries`,
      {
        method: "POST",
        body: JSON.stringify({ entry }),
      }
    );
    console.log(`  ✅ Created entry: "${entryName}"`);
    
    // Publish the entry
    const entryUid = res.entry.uid;
    try {
      await contentstackFetch(
        `/v3/content_types/${contentTypeUid}/entries/${entryUid}/publish`,
        {
          method: "POST",
          body: JSON.stringify({
            entry: {
              environments: [process.env.CONTENTSTACK_ENVIRONMENT || "development"],
              locales: ["en-us"],
            },
          }),
        }
      );
      console.log(`  📤 Published entry: "${entryName}"`);
    } catch (publishError) {
      console.log(`  ⚠️  Created but couldn't publish "${entryName}": ${publishError.message}`);
    }
    
    return res.entry;
  } catch (error) {
    console.error(`  ❌ Error creating entry "${entryName}": ${error.message}`);
    // Don't throw - just log and continue
    return null;
  }
}

async function populateEntries() {
  console.log("\n📝 Populating content entries...\n");

  // Create Service entries
  console.log("Creating Service entries...");
  for (const service of serviceEntries) {
    await createEntry("service", service, "service_id");
  }

  // Create Feature entries
  console.log("\nCreating Feature entries...");
  for (const feature of featureEntries) {
    await createEntry("feature", feature, "feature_id");
  }

  // Create Team Member entries (without photos for now)
  console.log("\nCreating Team Member entries...");
  for (const member of teamMemberEntries) {
    // Skip photo field as it needs file upload
    const { photo, ...memberData } = member;
    await createEntry("team_member", memberData, "name");
  }

  // Create Company Info (singleton)
  console.log("\nCreating Company Info entry...");
  const { logo, ...companyData } = companyInfoEntry;
  await createEntry("company_info", companyData, "company_name");

  // Create Contact Info (singleton)
  console.log("\nCreating Contact Info entry...");
  await createEntry("contact_info", contactInfoEntry, "phone");
}

/* ------------------------------
   MAIN EXECUTION
--------------------------------*/
(async function setup() {
  console.log("🚀 Setting up Contentstack...\n");
  
  let contentTypesSuccess = 0;
  
  try {
    // Step 1: Create content types
    console.log("📦 Creating content types...\n");
  for (const ct of contentTypes) {
      const success = await createContentType(ct);
      if (success) contentTypesSuccess++;
  }
    console.log(`\n✅ Content types: ${contentTypesSuccess}/${contentTypes.length} processed successfully.\n`);

    // Step 2: Populate entries
    try {
      await populateEntries();
      console.log("\n✅ Entries populated successfully.");
    } catch (error) {
      console.error("\n⚠️  Some entries may not have been created:", error.message);
    }

    console.log("\n🎉 Contentstack setup complete!");
    console.log("\n📌 Next steps:");
    console.log("1. Upload photos for team members in Contentstack dashboard");
    console.log("2. Add company logo to Company Info");
    console.log("3. Review and update content as needed");
    console.log("4. Update your frontend to fetch from Contentstack API\n");
  } catch (error) {
    console.error("\n❌ Unexpected error:", error.message);
    console.log("\n⚠️  Setup may be incomplete. Please review the logs above.\n");
    process.exit(1);
  }
})();
