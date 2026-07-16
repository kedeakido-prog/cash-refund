// CASH REFUND Platform - Shared Data & Utilities

const mockClaims = [
  {
    id: '1', claimId: 'CR-2026-001542', customerId: '1', status: 'paid',
    type: 'shipment_delay', amount: 156.99, estimatedRefund: 156.99,
    merchant: 'Amazon', orderNumber: 'AMZ-987654321',
    purchaseDate: '2025-12-01', submitDate: '2025-12-15', completionDate: '2026-05-20',
    description: 'Package was delayed by 45 days', assignedAgent: 'Sarah Johnson', progress: 100,
    notes: ['Verified shipping delay', 'Merchant approved refund', 'Refund processed'],
    documents: [
      { name: 'shipping_receipt.pdf', url: '#', uploadDate: '2025-12-15' },
      { name: 'delay_evidence.pdf', url: '#', uploadDate: '2025-12-16' },
    ],
    reason: 'Shipment Delay', customerName: 'John Anderson',
    customerEmail: 'john.anderson@email.com', customerPhone: '+1 (555) 123-4567',
  },
  {
    id: '2', claimId: 'CR-2026-001543', customerId: '2', status: 'investigating',
    type: 'lost_package', amount: 289.50, estimatedRefund: 289.50,
    merchant: 'eBay', orderNumber: 'EBY-456789012',
    purchaseDate: '2025-11-15', submitDate: '2025-11-28',
    description: 'Package marked as delivered but never received', assignedAgent: 'Michael Chen', progress: 65,
    notes: ['Package tracking verified', 'Investigating with carrier', 'Awaiting merchant response'],
    documents: [{ name: 'tracking_number.pdf', url: '#', uploadDate: '2025-11-28' }],
  },
  {
    id: '3', claimId: 'CR-2026-001544', customerId: '3', status: 'submitted',
    type: 'return_refund', amount: 75.00, estimatedRefund: 60.00,
    merchant: 'Shein', orderNumber: 'SHN-123456789',
    purchaseDate: '2025-12-05', submitDate: '2025-12-20',
    description: 'Return not processed after 60 days', progress: 20,
    notes: ['Initial verification in progress'], documents: [],
  },
];

const mockCustomers = [
  { id: '1', firstName: 'John', lastName: 'Anderson', email: 'john.anderson@email.com', phone: '+1 (555) 123-4567', country: 'United States', joinDate: '2024-03-15', totalClaims: 3, totalRecovered: 612.48 },
  { id: '2', firstName: 'Emma', lastName: 'Wilson', email: 'emma.wilson@email.com', phone: '+44 (020) 7123-4567', country: 'United Kingdom', joinDate: '2024-05-20', totalClaims: 2, totalRecovered: 445.75 },
  { id: '3', firstName: 'Liam', lastName: "O'Brien", email: 'liam.obrien@email.com', phone: '+353 1 123 4567', country: 'Ireland', joinDate: '2024-07-10', totalClaims: 1, totalRecovered: 75.00 },
];

const mockEmailTemplates = [
  { id: '1', name: 'Claim Received', category: 'Notification', subject: 'Your claim {{claimId}} has been received', body: 'Dear {{customerName}}, We have received your claim...', createdDate: '2024-01-15' },
  { id: '2', name: 'Claim Approved', category: 'Notification', subject: 'Great news! Your claim {{claimId}} is approved', body: 'Dear {{customerName}}, We are pleased to inform you...', createdDate: '2024-01-15' },
  { id: '3', name: 'Claim Rejected', category: 'Notification', subject: 'Update on your claim {{claimId}}', body: 'Dear {{customerName}}, After careful review...', createdDate: '2024-01-15' },
  { id: '4', name: 'Welcome Email', category: 'Onboarding', subject: 'Welcome to CASH REFUND!', body: 'Dear {{customerName}}, Welcome aboard...', createdDate: '2024-01-15' },
];

const mockEmails = [
  { id: '1', from: 'john.anderson@email.com', to: ['support@cashrefund.com'], subject: 'Question about claim CR-2026-001542', preview: 'Hi, I wanted to follow up on my claim...', timestamp: '2026-05-30 10:24', read: false, body: 'Hi, I wanted to follow up on my claim CR-2026-001542. Can you give me an update on the current status? Thank you.' },
  { id: '2', from: 'emma.wilson@email.com', to: ['support@cashrefund.com'], subject: 'Documents for claim CR-2026-001543', preview: 'Please find attached the documents...', timestamp: '2026-05-29 14:51', read: true, body: 'Please find attached the documents you requested for my lost package claim. Let me know if you need anything else.' },
  { id: '3', from: 'support@amazon.com', to: ['support@cashrefund.com'], subject: 'Re: Refund Request AMZ-987654321', preview: 'Thank you for contacting Amazon...', timestamp: '2026-05-28 09:15', read: true, body: 'Thank you for contacting Amazon Customer Service. We have reviewed the refund request and are processing it accordingly.' },
];

const mockTickets = [
  { id: '1', ticketId: 'TKT-2026-001', customerId: '1', subject: 'Claim status not updating', status: 'open', priority: 'high', createdDate: '2026-05-28', messages: [{ sender: 'customer', text: "My claim hasn't updated in 2 weeks.", date: '2026-05-28' }, { sender: 'agent', text: "We're investigating this for you.", date: '2026-05-29' }] },
  { id: '2', ticketId: 'TKT-2026-002', customerId: '2', subject: 'Lost package — no tracking update', status: 'in_progress', priority: 'medium', createdDate: '2026-05-27', messages: [{ sender: 'customer', text: 'The tracking shows delivered but I never received it.', date: '2026-05-27' }] },
  { id: '3', ticketId: 'TKT-2026-003', customerId: '3', subject: 'How do I upload documents?', status: 'resolved', priority: 'low', createdDate: '2026-05-26', messages: [{ sender: 'customer', text: 'I cannot figure out how to upload my documents.', date: '2026-05-26' }, { sender: 'agent', text: "Go to your claim page and click 'Upload Evidence'.", date: '2026-05-26' }] },
];

const mockBlogPosts = [
  { id: '1', title: '5 Common Mistakes When Filing Refund Claims', category: 'Tips', author: 'Sarah Johnson', excerpt: 'Avoid these common pitfalls when submitting your refund claim to maximize your chances of success.', content: 'Full article content here...', status: 'published', views: 2341, publishDate: '2026-05-15', date: '2026-05-15', featured: true },
  { id: '2', title: 'Understanding Chargeback Rights in 2026', category: 'Guide', author: 'Michael Chen', excerpt: 'A comprehensive guide to your chargeback rights and how to use them effectively.', content: 'Full article content here...', status: 'published', views: 1876, publishDate: '2026-05-10', date: '2026-05-10', featured: false },
  { id: '3', title: 'How to Track International Shipment Refunds', category: 'How-To', author: 'Emma Wilson', excerpt: 'Step-by-step guide for tracking and recovering refunds on international shipments.', content: 'Full article content here...', status: 'draft', views: 0, publishDate: '2026-05-20', date: '2026-05-20', featured: false },
];

const mockFAQAdmin = [
  { id: '1', question: 'How long does a refund claim take?', answer: 'Most claims are processed within 15-30 business days.', category: 'Process', status: 'published' },
  { id: '2', question: 'What documents do I need?', answer: 'You will need your order confirmation, shipping receipt, and any communication with the merchant.', category: 'Requirements', status: 'published' },
  { id: '3', question: 'What is your success rate?', answer: 'We have a 96% success rate across all claim types.', category: 'General', status: 'published' },
];

const analyticsMonthly = [
  { month: 'Jan', claims: 320, recovered: 48000, label: 'Jan' },
  { month: 'Feb', claims: 280, recovered: 41000, label: 'Feb' },
  { month: 'Mar', claims: 410, recovered: 62000, label: 'Mar' },
  { month: 'Apr', claims: 390, recovered: 58000, label: 'Apr' },
  { month: 'May', claims: 520, recovered: 78000, label: 'May' },
  { month: 'Jun', claims: 480, recovered: 72000, label: 'Jun' },
];

const topCountries = [
  { countryCode: 'US', country: 'United States', claims: 3245, value: '$1.2M' },
  { countryCode: 'GB', country: 'United Kingdom', claims: 1876, value: '$678K' },
  { countryCode: 'DE', country: 'Germany', claims: 1432, value: '$521K' },
  { countryCode: 'FR', country: 'France', claims: 1187, value: '$435K' },
  { countryCode: 'AU', country: 'Australia', claims: 987, value: '$362K' },
];

// SVG icon references for service categories (professional icons)
const svcIcons = {
  package: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
  search: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  refresh: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>`,
  cart: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
  percent: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>`,
  plane: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`,
  credit: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
  shield: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
};

const serviceCategories = [
  { id: '1', name: 'Shipment Delay Refunds', description: 'Recover compensation for delayed deliveries', color: 'from-blue-500 to-blue-600', icon: svcIcons.package },
  { id: '2', name: 'Lost Package Claims', description: 'File claims for packages that never arrived', color: 'from-cyan-500 to-cyan-600', icon: svcIcons.search },
  { id: '3', name: 'Return Management', description: 'Manage and track product returns', color: 'from-emerald-500 to-emerald-600', icon: svcIcons.refresh },
  { id: '4', name: 'E-Commerce Refunds', description: 'Recover refunds from online purchases', color: 'from-purple-500 to-purple-600', icon: svcIcons.cart },
  { id: '5', name: 'VAT Tax Refunds', description: 'Claim VAT tax refunds on international purchases', color: 'from-amber-500 to-amber-600', icon: svcIcons.percent },
  { id: '6', name: 'Travel Refunds', description: 'Recover refunds for canceled travel', color: 'from-pink-500 to-pink-600', icon: svcIcons.plane },
  { id: '7', name: 'Chargeback Assistance', description: 'Professional chargeback dispute support', color: 'from-red-500 to-red-600', icon: svcIcons.credit },
  { id: '8', name: 'Consumer Protection', description: 'File consumer protection claims', color: 'from-indigo-500 to-indigo-600', icon: svcIcons.shield },
];

const howItWorksSteps = [
  { step: '01', title: 'Submit Your Claim', description: 'Fill out our simple online form with your purchase details and reason for refund.', time: '5 minutes' },
  { step: '02', title: 'Document Upload', description: 'Upload supporting documents such as receipts, tracking info, and correspondence.', time: '10 minutes' },
  { step: '03', title: 'Claim Verification', description: 'Our team verifies your claim and assesses its validity based on merchant policies.', time: '1-2 days' },
  { step: '04', title: 'Negotiation', description: 'We negotiate directly with merchants and carriers on your behalf.', time: '3-10 days' },
  { step: '05', title: 'Approval & Processing', description: 'Once approved, we process the refund through secure payment channels.', time: '2-5 days' },
  { step: '06', title: 'Funds Received', description: 'Your refund is transferred directly to your original payment method or bank account.', time: '1-3 days' },
];

const whyIconsSVG = {
  zap: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  lock: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  globe: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  trending: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
  users: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  eye: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  cpu: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>`,
  shield: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
};

const whyChooseUs = [
  { icon: whyIconsSVG.zap, title: 'Fast Processing', description: 'Get your refund approved in as little as 15 days' },
  { icon: whyIconsSVG.lock, title: 'Secure Claims', description: 'Enterprise-level encryption protects your data' },
  { icon: whyIconsSVG.globe, title: 'Global Coverage', description: 'We serve customers in 127+ countries worldwide' },
  { icon: whyIconsSVG.trending, title: 'High Success Rate', description: '78% of claims are approved and fully recovered' },
  { icon: whyIconsSVG.users, title: 'Expert Team', description: 'Industry veterans with decades of experience' },
  { icon: whyIconsSVG.eye, title: 'Real-Time Tracking', description: 'Monitor your claim status 24/7 from your dashboard' },
  { icon: whyIconsSVG.cpu, title: 'Automated Systems', description: 'AI-powered verification and processing' },
  { icon: whyIconsSVG.shield, title: 'Enterprise Security', description: 'ISO 27001 certified security standards' },
];

const mockTestimonials = [
  { id: '1', customerName: 'Sarah M.', country: 'United States', rating: 5, review: 'Recovered $450 from a delayed shipment I thought was lost forever. The process was seamless!', amount: '$450', date: '2026-04-15' },
  { id: '2', customerName: 'James T.', country: 'United Kingdom', rating: 5, review: 'Incredible service. They handled everything with Amazon and got my full refund in just 12 days.', amount: '$289', date: '2026-04-20' },
  { id: '3', customerName: 'Maria G.', country: 'Germany', rating: 5, review: 'Professional, fast, and transparent. I will definitely use CASH REFUND for all future issues.', amount: '$178', date: '2026-05-01' },
  { id: '4', customerName: 'David K.', country: 'Australia', rating: 4, review: 'Got my VAT refund sorted quickly. Communication was excellent throughout the process.', amount: '$312', date: '2026-05-10' },
  { id: '5', customerName: 'Priya S.', country: 'Canada', rating: 5, review: 'Lost a high-value package and was devastated. CASH REFUND recovered every cent within 3 weeks!', amount: '$680', date: '2026-05-18' },
  { id: '6', customerName: 'Thomas B.', country: 'France', rating: 5, review: 'Travel refund for a canceled flight was processed faster than I expected. Highly recommend!', amount: '$524', date: '2026-05-22' },
];

const mockFAQs = [
  { id: '1', question: 'What types of refunds can you help me recover?', answer: 'We handle shipment delays, lost packages, return management, e-commerce refunds, VAT tax refunds, travel refunds, chargeback assistance, and consumer protection claims globally.', category: 'General' },
  { id: '2', question: 'How long does the refund process take?', answer: 'Most claims are resolved within 15-30 business days. Simple cases may be resolved in as few as 5 days, while complex international claims may take up to 60 days.', category: 'General' },
  { id: '3', question: 'What is your success rate?', answer: 'We maintain a 96% success rate across all claim types. Our team of experts knows exactly how to navigate merchant policies and consumer protection laws.', category: 'General' },
  { id: '4', question: 'What documents do I need to submit a claim?', answer: 'You will need your order confirmation or receipt, any shipping or tracking information, photos of damaged items if applicable, and any correspondence with the merchant.', category: 'Claims' },
  { id: '5', question: 'Can I track my claim status?', answer: 'Yes! Use our Track Claim page to get real-time updates. You will also receive email notifications at every stage of your claim.', category: 'Claims' },
  { id: '6', question: 'Do you handle international claims?', answer: 'Absolutely. We operate in 127+ countries and have expertise in international consumer protection laws, VAT regulations, and cross-border dispute resolution.', category: 'Claims' },
  { id: '7', question: 'How does your pricing work?', answer: 'We operate on a success-fee model — you only pay when we successfully recover your refund. There are no upfront costs. Our fee is a percentage of the recovered amount.', category: 'Pricing' },
  { id: '8', question: 'Is there a minimum claim amount?', answer: 'We handle claims starting from $25. For very small amounts, our self-service tools may be more cost-effective than our managed service.', category: 'Pricing' },
  { id: '9', question: 'How is my personal data protected?', answer: 'We use AES-256 encryption for all data at rest and TLS 1.3 for data in transit. We are GDPR compliant and never sell your personal information to third parties.', category: 'Security' },
  { id: '10', question: 'Is it safe to share my order details?', answer: 'Yes. We only request the minimum information needed to process your claim. Your payment information is never stored on our servers.', category: 'Security' },
];

// Alias for compatibility
const mockSupportTickets = mockTickets;
