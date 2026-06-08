export const users = [
  {
    id: "u1",
    email: "admin@example.com",
    password_hash: "hashed_password_example",
    full_name: "Admin User",
    business_name: "BizEase Solutions",
    phone: "9876543210",
    created_at: "2026-06-01T08:30:00.000Z",
    updated_at: "2026-06-01T08:30:00.000Z",
  },
];

export const businesses = [
  {
    id: "b1",
    user_id: "u1",
    business_name: "BizEase Solutions",
    email: "admin@example.com",
    verification_status: "verified",
    verification_progress: 100,
    created_at: "2026-06-01T08:30:00.000Z",
    updated_at: "2026-06-01T08:30:00.000Z",
  },
];

export const documents = [
  {
    id: "d1",
    business_id: "b1",
    document_type: "pan_card",
    document_name: "PAN Card",
    file_url: "https://example.com/files/pan_card.pdf",
    file_type: "pdf",
    file_size: 123456,
    status: "verified",
    expiry_date: "2027-06-01",
    remarks: "Document verified successfully",
    uploaded_at: "2026-06-02T10:00:00.000Z",
    updated_at: "2026-06-02T10:00:00.000Z",
  },
];

export const notifications = [
  { id: 'n1', type: 'submission', eventType: 'info', title: 'New Submission Received', message: 'Rahul Mehta submitted GST Registration form SUB-001', time: '2 min ago', read: false },
  { id: 'n2', type: 'payment', eventType: 'success', title: 'Payment Confirmed', message: '₹2,500 payment received from Rahul Mehta via UPI', time: '5 min ago', read: false },
  { id: 'n3', type: 'vendor', eventType: 'warning', title: 'Vendor Assignment Pending', message: 'PAN Application SUB-002 waiting for vendor assignment', time: '15 min ago', read: false },
  { id: 'n4', type: 'workflow', eventType: 'error', title: 'Workflow Escalation', message: 'GST Amendment SUB-007 escalated - SLA breach', time: '30 min ago', read: false },
  { id: 'n5', type: 'submission', eventType: 'success', title: 'Form Approved', message: 'PAN Application SUB-002 approved by Rajesh Kumar', time: '1 hour ago', read: true },
  { id: 'n6', type: 'payment', eventType: 'error', title: 'Payment Failed', message: '₹500 payment failed for Vikram Singh (Aadhaar Correction)', time: '1.5 hours ago', read: true },
  { id: 'n7', type: 'vendor', eventType: 'info', title: 'Vendor Status Updated', message: 'Karan Malhotra marked as inactive', time: '2 hours ago', read: true },
  { id: 'n8', type: 'workflow', eventType: 'success', title: 'Workflow Completed', message: 'FSSAI License SUB-006 workflow completed successfully', time: '3 hours ago', read: true },
  { id: 'n9', type: 'submission', eventType: 'warning', title: 'New Submission Received', message: 'Deepak Verma submitted GST Amendment SUB-007', time: '4 hours ago', read: true },
  { id: 'n10', type: 'vendor', eventType: 'success', title: 'New Vendor Registration', message: 'Neha Joshi registered as a new vendor', time: '5 hours ago', read: true },
];

export const sessions = [
  {
    id: "s1",
    token: "token-abc-123",
    user_id: "u1",
    created_at: "2026-06-01T08:30:00.000Z",
    expires_at: "2026-12-01T08:30:00.000Z",
  },
];

export const vendors = [
  {
    id: "VEN-001",
    name: "Rajesh Kumar",
    email: "rajesh.kumar@vendor.com",
    designation: "Senior Consultant",
    photo: "RK",
    activeTasks: 12,
    approvalRate: 94,
    avgResponseTime: "2.1 hrs",
    status: "active",
    department: "Taxation",
  },
  {
    id: "VEN-002",
    name: "Priya Sharma",
    email: "priya.sharma@vendor.com",
    designation: "Legal Advisor",
    photo: "PS",
    activeTasks: 8,
    approvalRate: 91,
    avgResponseTime: "1.8 hrs",
    status: "active",
    department: "Legal",
  },
  {
    id: "VEN-003",
    name: "Amit Patel",
    email: "amit.patel@vendor.com",
    designation: "Business Consultant",
    photo: "AP",
    activeTasks: 15,
    approvalRate: 88,
    avgResponseTime: "3.2 hrs",
    status: "active",
    department: "Registration",
  },
  {
    id: "VEN-004",
    name: "Sneha Gupta",
    email: "sneha.gupta@vendor.com",
    designation: "Compliance Officer",
    photo: "SG",
    activeTasks: 6,
    approvalRate: 86,
    avgResponseTime: "2.5 hrs",
    status: "active",
    department: "Compliance",
  },
  {
    id: "VEN-005",
    name: "Vikram Singh",
    email: "vikram.singh@vendor.com",
    designation: "Documentation Specialist",
    photo: "VS",
    activeTasks: 10,
    approvalRate: 82,
    avgResponseTime: "4.0 hrs",
    status: "active",
    department: "Documentation",
  },
  {
    id: "VEN-006",
    name: "Ananya Reddy",
    email: "ananya.reddy@vendor.com",
    designation: "License Consultant",
    photo: "AR",
    activeTasks: 9,
    approvalRate: 89,
    avgResponseTime: "2.0 hrs",
    status: "active",
    department: "Licensing",
  },
  {
    id: "VEN-007",
    name: "Karan Malhotra",
    email: "karan.malhotra@vendor.com",
    designation: "Tax Consultant",
    photo: "KM",
    activeTasks: 0,
    approvalRate: 79,
    avgResponseTime: "5.5 hrs",
    status: "inactive",
    department: "Taxation",
  },
  {
    id: "VEN-008",
    name: "Neha Joshi",
    email: "neha.joshi@vendor.com",
    designation: "Senior Advisor",
    photo: "NJ",
    activeTasks: 4,
    approvalRate: 92,
    avgResponseTime: "1.5 hrs",
    status: "on_leave",
    department: "Advisory",
  },
];

export const transactions = [
  { id: "TXN-001", orderId: "ORD-2026-1201", customer: "Rahul Mehta", form: "GST Registration", amount: 2500, status: "completed", date: "2026-06-06", paymentMethod: "UPI" },
  { id: "TXN-002", orderId: "ORD-2026-1198", customer: "Priya Sharma", form: "PAN Card Application", amount: 1200, status: "completed", date: "2026-06-05", paymentMethod: "Credit Card" },
  { id: "TXN-003", orderId: "ORD-2026-1195", customer: "Amit Patel", form: "Company Registration", amount: 15000, status: "completed", date: "2026-06-05", paymentMethod: "Net Banking" },
  { id: "TXN-004", orderId: "ORD-2026-1190", customer: "Sneha Gupta", form: "Trademark Registration", amount: 8500, status: "pending", date: "2026-06-04", paymentMethod: "UPI" },
  { id: "TXN-005", orderId: "ORD-2026-1187", customer: "Vikram Singh", form: "Aadhaar Correction", amount: 500, status: "failed", date: "2026-06-04", paymentMethod: "Debit Card" },
  { id: "TXN-006", orderId: "ORD-2026-1182", customer: "Ananya Reddy", form: "FSSAI License", amount: 3200, status: "completed", date: "2026-06-03", paymentMethod: "UPI" },
  { id: "TXN-007", orderId: "ORD-2026-1178", customer: "Deepak Verma", form: "GST Amendment", amount: 1800, status: "completed", date: "2026-06-03", paymentMethod: "Credit Card" },
  { id: "TXN-008", orderId: "ORD-2026-1175", customer: "Neha Joshi", form: "Partnership Deed", amount: 4500, status: "completed", date: "2026-06-02", paymentMethod: "Net Banking" },
  { id: "TXN-009", orderId: "ORD-2026-1170", customer: "Karan Malhotra", form: "Import License", amount: 12000, status: "pending", date: "2026-06-02", paymentMethod: "UPI" },
  { id: "TXN-010", orderId: "ORD-2026-1165", customer: "Rohit Agarwal", form: "MSME Registration", amount: 750, status: "refunded", date: "2026-06-01", paymentMethod: "Debit Card" },
];

export const auditLogs = [
  { id: "LOG-001", user: "Admin", action: "Login", timestamp: "2026-06-06 09:15:00", module: "Authentication", details: "Admin logged in from IP 192.168.1.100" },
  { id: "LOG-002", user: "Rajesh Kumar", action: "Form Approved", timestamp: "2026-06-06 10:30:00", module: "Workflow", details: "PAN Card Application SUB-002 approved" },
  { id: "LOG-003", user: "System", action: "Payment Received", timestamp: "2026-06-06 11:45:00", module: "Payments", details: "₹2,500 received via UPI for SUB-001" },
  { id: "LOG-004", user: "Vikram Singh", action: "Form Rejected", timestamp: "2026-06-06 12:20:00", module: "Workflow", details: "Aadhaar Correction SUB-005 rejected - missing documents" },
  { id: "LOG-005", user: "Admin", action: "Vendor Updated", timestamp: "2026-06-05 14:10:00", module: "Vendors", details: "Vendor VEN-007 status changed to inactive" },
  { id: "LOG-006", user: "Priya Sharma", action: "Form Approved", timestamp: "2026-06-05 15:30:00", module: "Workflow", details: "Partnership Deed SUB-008 approved" },
  { id: "LOG-007", user: "System", action: "Invoice Generated", timestamp: "2026-06-05 16:00:00", module: "Billing", details: "Invoice INV-2026-0456 generated for ORD-2026-1198" },
  { id: "LOG-008", user: "Amit Patel", action: "Form Assigned", timestamp: "2026-06-05 16:45:00", module: "Workflow", details: "Company Registration SUB-003 assigned to Amit Patel" },
  { id: "LOG-009", user: "Admin", action: "Report Exported", timestamp: "2026-06-04 17:30:00", module: "Reports", details: "Monthly revenue report exported for May 2026" },
  { id: "LOG-010", user: "Ananya Reddy", action: "Form Approved", timestamp: "2026-06-04 18:15:00", module: "Workflow", details: "FSSAI License SUB-006 approved" },
];

export const submissionTrends = [
  { month: "Jan", submissions: 820, approvals: 710, rejections: 110 },
  { month: "Feb", submissions: 900, approvals: 790, rejections: 110 },
  { month: "Mar", submissions: 1050, approvals: 920, rejections: 130 },
  { month: "Apr", submissions: 980, approvals: 860, rejections: 120 },
  { month: "May", submissions: 1120, approvals: 980, rejections: 140 },
  { month: "Jun", submissions: 1200, approvals: 1060, rejections: 140 },
  { month: "Jul", submissions: 1150, approvals: 1010, rejections: 140 },
  { month: "Aug", submissions: 1280, approvals: 1130, rejections: 150 },
  { month: "Sep", submissions: 1350, approvals: 1190, rejections: 160 },
  { month: "Oct", submissions: 1420, approvals: 1260, rejections: 160 },
  { month: "Nov", submissions: 1500, approvals: 1340, rejections: 160 },
  { month: "Dec", submissions: 1177, approvals: 1037, rejections: 140 },
];

export const revenueData = [
  { month: "Jan", revenue: 32000, expenses: 18000 },
  { month: "Feb", revenue: 35000, expenses: 19500 },
  { month: "Mar", revenue: 38000, expenses: 20000 },
  { month: "Apr", revenue: 40000, expenses: 21000 },
  { month: "May", revenue: 43000, expenses: 22000 },
  { month: "Jun", revenue: 46000, expenses: 23500 },
  { month: "Jul", revenue: 44500, expenses: 22800 },
  { month: "Aug", revenue: 47000, expenses: 24000 },
  { month: "Sep", revenue: 49000, expenses: 25000 },
  { month: "Oct", revenue: 51000, expenses: 26000 },
  { month: "Nov", revenue: 53000, expenses: 27000 },
  { month: "Dec", revenue: 48520, expenses: 24500 },
];

export const workflowDistribution = [
  { name: "Pending", value: 35, color: "#f59e0b" },
  { name: "In Review", value: 25, color: "#3b82f6" },
  { name: "Approved", value: 30, color: "#22c55e" },
  { name: "Rejected", value: 10, color: "#ef4444" },
];

export const vendorPerformance = [
  { name: "Rajesh Kumar", performance: 98 },
  { name: "Priya Sharma", performance: 95 },
  { name: "Amit Patel", performance: 92 },
  { name: "Sneha Gupta", performance: 89 },
  { name: "Vikram Singh", performance: 85 },
  { name: "Ananya Reddy", performance: 78 },
];

export const recentActivity = [
  { id: "act-1", type: "submission", message: "New form submission received from Rahul Mehta for GST Registration", time: "2 min ago", user: "Rahul Mehta", avatar: "RM" },
  { id: "act-2", type: "approval", message: "PAN Card application approved by Rajesh Kumar", time: "15 min ago", user: "Rajesh Kumar", avatar: "RK" },
  { id: "act-3", type: "payment", message: "Payment of ₹2,500 received from Priya Sharma", time: "32 min ago", user: "Priya Sharma", avatar: "PS" },
  { id: "act-4", type: "rejection", message: "Aadhaar correction form rejected - insufficient documents", time: "1 hour ago", user: "Vikram Singh", avatar: "VS" },
  { id: "act-5", type: "review", message: "Company registration form forwarded to legal team", time: "1.5 hours ago", user: "Amit Patel", avatar: "AP" },
  { id: "act-6", type: "submission", message: "New form submission from Sneha Gupta for Trademark Registration", time: "2 hours ago", user: "Sneha Gupta", avatar: "SG" },
  { id: "act-7", type: "approval", message: "FSSAI License renewal approved for Green Foods Pvt Ltd", time: "3 hours ago", user: "Ananya Reddy", avatar: "AR" },
  { id: "act-8", type: "payment", message: "Payment of ₹4,800 received from Deepak Verma", time: "3.5 hours ago", user: "Deepak Verma", avatar: "DV" },
  { id: "act-9", type: "review", message: "GST amendment form reviewed and escalated to manager", time: "4 hours ago", user: "Neha Joshi", avatar: "NJ" },
  { id: "act-10", type: "submission", message: "New form submission from Karan Malhotra for Import License", time: "5 hours ago", user: "Karan Malhotra", avatar: "KM" },
];

export const recentSubmissions = [
  { id: "SUB-001", customerName: "Rahul Mehta", phone: "+91 98765 43210", formName: "GST Registration", submissionDate: "2026-06-06", paymentStatus: "paid", workflowStatus: "in_review", currentVendor: "Rajesh Kumar", amount: 2500 },
  { id: "SUB-002", customerName: "Priya Sharma", phone: "+91 87654 32109", formName: "PAN Card Application", submissionDate: "2026-06-05", paymentStatus: "paid", workflowStatus: "approved", currentVendor: "Priya Sharma", amount: 1200 },
  { id: "SUB-003", customerName: "Amit Patel", phone: "+91 76543 21098", formName: "Company Registration", submissionDate: "2026-06-05", paymentStatus: "paid", workflowStatus: "pending", currentVendor: "Amit Patel", amount: 15000 },
  { id: "SUB-004", customerName: "Sneha Gupta", phone: "+91 65432 10987", formName: "Trademark Registration", submissionDate: "2026-06-04", paymentStatus: "pending", workflowStatus: "waiting", currentVendor: "Vikram Singh", amount: 8500 },
  { id: "SUB-005", customerName: "Vikram Singh", phone: "+91 54321 09876", formName: "Aadhaar Correction", submissionDate: "2026-06-04", paymentStatus: "failed", workflowStatus: "rejected", currentVendor: "Sneha Gupta", amount: 500 },
  { id: "SUB-006", customerName: "Ananya Reddy", phone: "+91 43210 98765", formName: "FSSAI License", submissionDate: "2026-06-03", paymentStatus: "paid", workflowStatus: "approved", currentVendor: "Ananya Reddy", amount: 3200 },
  { id: "SUB-007", customerName: "Deepak Verma", phone: "+91 32109 87654", formName: "GST Amendment", submissionDate: "2026-06-03", paymentStatus: "paid", workflowStatus: "in_review", currentVendor: "Rajesh Kumar", amount: 1800 },
  { id: "SUB-008", customerName: "Neha Joshi", phone: "+91 21098 76543", formName: "Partnership Deed", submissionDate: "2026-06-02", paymentStatus: "paid", workflowStatus: "approved", currentVendor: "Priya Sharma", amount: 4500 },
  { id: "SUB-009", customerName: "Karan Malhotra", phone: "+91 10987 65432", formName: "Import License", submissionDate: "2026-06-02", paymentStatus: "pending", workflowStatus: "pending", currentVendor: "Amit Patel", amount: 12000 },
  { id: "SUB-010", customerName: "Rohit Agarwal", phone: "+91 09876 54321", formName: "MSME Registration", submissionDate: "2026-06-01", paymentStatus: "paid", workflowStatus: "expired", currentVendor: "Vikram Singh", amount: 750 },
];

export const forms = [
  { id: 'f1', name: 'GST Registration', description: 'Register for Goods and Services Tax', category: 'Taxation', fields: [ { id: '1', name: 'Business Name', type: 'text', required: true }, { id: '2', name: 'PAN Number', type: 'text', required: true }, { id: '3', name: 'Turnover', type: 'number', required: false } ], submissions: 342, status: 'active', createdAt: '2026-01-15' },
  { id: 'f2', name: 'PAN Card Application', description: 'Apply for new Permanent Account Number', category: 'Identity', fields: [ { id: '1', name: 'Full Name', type: 'text', required: true }, { id: '2', name: 'Date of Birth', type: 'date', required: true }, { id: '3', name: 'Photo', type: 'file', required: true } ], submissions: 256, status: 'active', createdAt: '2026-02-10' },
  { id: 'f3', name: 'Company Registration', description: 'Register a new private limited company', category: 'Business', fields: [ { id: '1', name: 'Company Name', type: 'text', required: true }, { id: '2', name: 'Registered Address', type: 'text', required: true }, { id: '3', name: 'Directors', type: 'number', required: true }, { id: '4', name: 'MOA Document', type: 'file', required: true } ], submissions: 189, status: 'active', createdAt: '2026-01-20' },
  { id: 'f4', name: 'FSSAI License', description: 'Food safety certification application', category: 'Licensing', fields: [ { id: '1', name: 'Business Type', type: 'dropdown', required: true }, { id: '2', name: 'Food Category', type: 'dropdown', required: true }, { id: '3', name: 'Capacity', type: 'number', required: false } ], submissions: 124, status: 'draft', createdAt: '2026-03-05' },
  { id: 'f5', name: 'Trademark Registration', description: 'Register your brand trademark', category: 'Legal', fields: [ { id: '1', name: 'Brand Name', type: 'text', required: true }, { id: '2', name: 'Logo', type: 'file', required: true }, { id: '3', name: 'Class', type: 'dropdown', required: true } ], submissions: 98, status: 'active', createdAt: '2026-02-28' },
  { id: 'f6', name: 'MSME Registration', description: 'Udyam registration for MSMEs', category: 'Business', fields: [ { id: '1', name: 'Aadhaar Number', type: 'text', required: true }, { id: '2', name: 'Business Type', type: 'dropdown', required: true } ], submissions: 167, status: 'archived', createdAt: '2025-12-10' },
];

export const formGroups = [
  { id: 'g1', name: 'Tax & Compliance', description: 'All tax registration and compliance related forms', forms: [ { id: 'f1', name: 'GST Registration', status: 'active' }, { id: 'f2', name: 'PAN Card Application', status: 'active' }, { id: 'f3', name: 'ITR Filing', status: 'draft' } ] },
  { id: 'g2', name: 'Business Registration', description: 'Forms for registering and incorporating businesses', forms: [ { id: 'f4', name: 'Company Registration', status: 'active' }, { id: 'f5', name: 'Partnership Deed', status: 'active' }, { id: 'f6', name: 'MSME Registration', status: 'active' } ] },
  { id: 'g3', name: 'Licensing', description: 'License and permit application forms', forms: [ { id: 'f7', name: 'FSSAI License', status: 'active' }, { id: 'f8', name: 'Import License', status: 'draft' } ] },
  { id: 'g4', name: 'Intellectual Property', description: 'Trademark, copyright and patent forms', forms: [ { id: 'f9', name: 'Trademark Registration', status: 'active' } ] },
];

export const availableForms = [
  { id: 'f1', name: 'GST Registration', status: 'active' },
  { id: 'f2', name: 'PAN Card Application', status: 'active' },
  { id: 'f3', name: 'Company Registration', status: 'active' },
  { id: 'f4', name: 'FSSAI License', status: 'active' },
  { id: 'f5', name: 'Trademark Registration', status: 'active' },
  { id: 'f6', name: 'MSME Registration', status: 'active' },
  { id: 'f7', name: 'Partnership Deed', status: 'draft' },
  { id: 'f8', name: 'Import License', status: 'active' },
  { id: 'f9', name: 'ITR Filing', status: 'draft' },
  { id: 'f10', name: 'Aadhaar Correction', status: 'active' },
];

export const templates = [
  { id: 't1', name: 'GST Registration Form', type: 'form', description: 'Standard GST registration form template with all required fields for new businesses', usageCount: 45, lastModified: '2026-06-01', gradient: 'from-indigo-500 to-purple-600' },
  { id: 't2', name: 'PAN Application Form', type: 'form', description: 'PAN card application template for individuals and entities', usageCount: 38, lastModified: '2026-05-28', gradient: 'from-blue-500 to-cyan-600' },
  { id: 't3', name: 'Document Approval Flow', type: 'workflow', description: 'Multi-step document review and approval workflow with escalation', usageCount: 62, lastModified: '2026-06-03', gradient: 'from-green-500 to-emerald-600' },
  { id: 't4', name: 'New Submission Alert', type: 'email', description: 'Email notification template sent when a new form submission is received', usageCount: 120, lastModified: '2026-05-20', gradient: 'from-amber-500 to-orange-600' },
  { id: 't5', name: 'Payment Confirmation', type: 'email', description: 'Payment receipt and confirmation email sent to customers', usageCount: 95, lastModified: '2026-05-25', gradient: 'from-pink-500 to-rose-600' },
  { id: 't6', name: 'Vendor Assignment Flow', type: 'workflow', description: 'Automatic vendor assignment based on form type and availability', usageCount: 48, lastModified: '2026-06-02', gradient: 'from-teal-500 to-cyan-600' },
  { id: 't7', name: 'Company Registration Form', type: 'form', description: 'Complete company incorporation form template for Pvt Ltd companies', usageCount: 22, lastModified: '2026-05-15', gradient: 'from-violet-500 to-purple-600' },
  { id: 't8', name: 'Approval Reminder Email', type: 'email', description: 'Reminder email template for pending approvals', usageCount: 78, lastModified: '2026-06-04', gradient: 'from-red-500 to-pink-600' },
];

export const workflowNodes = [
  { id: "node-1", label: "Customer Submission", status: "completed", assignee: "System" },
  { id: "node-2", label: "CA Review", status: "current", assignee: "Rajesh Kumar" },
  { id: "node-3", label: "Legal Review", status: "pending", assignee: "Priya Sharma" },
  { id: "node-4", label: "Manager Approval", status: "pending", assignee: "Admin" },
  { id: "node-5", label: "Final Completion", status: "pending", assignee: "System" },
];

export const settings = {
  companyName: 'Admin Dashboard',
  companyEmail: 'admin@example.com',
  timezone: 'Asia/Kolkata',
  language: 'en',
  isDark: false,
  primaryColor: '#4F46E5',
  twoFactor: false,
  sessionTimeout: '30',
  passwordMinLength: '8',
  requireUppercase: true,
  requireNumbers: true,
  requireSpecial: false,
  emailNotifications: true,
  smsNotifications: false,
  notifFrequency: 'realtime',
  integrations: [
    { id: 'zapier', name: 'Zapier', description: 'Automate workflows with 5000+ apps', connected: false },
  ],
  teamMembers: [
    { id: 'team-1', name: 'Rajesh Kumar', role: 'Admin', email: 'rajesh.kumar@example.com', status: 'active' },
    { id: 'team-2', name: 'Priya Sharma', role: 'Manager', email: 'priya.sharma@example.com', status: 'active' },
  ],
};

function computeKPIs() {
  const totalVendors = vendors.length;
  const activeVendors = vendors.filter((v) => v.status === 'active').length;
  const totalSubmissions = recentSubmissions.length;
  const paidCount = recentSubmissions.filter((s) => s.paymentStatus === 'paid').length;
  const approvedCount = recentSubmissions.filter((s) => s.workflowStatus === 'approved').length;
  const rejectedCount = recentSubmissions.filter((s) => s.workflowStatus === 'rejected').length;
  const pendingCount = recentSubmissions.filter((s) => s.workflowStatus === 'pending' || s.workflowStatus === 'waiting').length;
  const inReviewCount = recentSubmissions.filter((s) => s.workflowStatus === 'in_review').length;
  const totalRevenue = transactions.filter((t) => t.status === 'completed').reduce((sum, t) => sum + t.amount, 0);
  const successPayments = transactions.filter((t) => t.status === 'completed').length;
  const failedPayments = transactions.filter((t) => t.status === 'failed').length;
  const approvalRate = totalSubmissions > 0 ? (approvedCount / totalSubmissions) * 100 : 0;
  const rejectionRate = totalSubmissions > 0 ? (rejectedCount / totalSubmissions) * 100 : 0;

  return [
    {
      id: 'kpi-1',
      title: 'Total Vendors',
      value: String(totalVendors),
      subtitle: `${activeVendors} active`,
      change: activeVendors,
      changeType: 'up',
      icon: 'Store',
      gradient: 'from-blue-500 to-blue-600',
      bgLight: 'bg-blue-50',
      textColor: 'text-blue-600',
      sparkline: vendors.map((_, i) => Math.floor(Math.random() * 5) + totalVendors - 3 + i),
    },
    {
      id: 'kpi-2',
      title: 'Total Submissions',
      value: String(totalSubmissions),
      subtitle: `${paidCount} paid`,
      change: paidCount,
      changeType: 'up',
      icon: 'Inbox',
      gradient: 'from-indigo-500 to-purple-600',
      bgLight: 'bg-indigo-50',
      textColor: 'text-indigo-600',
      sparkline: recentSubmissions.map((_, i) => Math.floor(Math.random() * 3) + totalSubmissions - 4 + i),
    },
    {
      id: 'kpi-3',
      title: 'Active Workflows',
      value: String(inReviewCount + pendingCount),
      subtitle: `${inReviewCount} in review`,
      change: inReviewCount,
      changeType: 'up',
      icon: 'Workflow',
      gradient: 'from-emerald-500 to-teal-600',
      bgLight: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      sparkline: [1, 2, pendingCount, inReviewCount, 1, 2, 0].map((v) => v + 1),
    },
    {
      id: 'kpi-4',
      title: 'Pending Reviews',
      value: String(pendingCount),
      subtitle: 'needs attention',
      change: pendingCount,
      changeType: 'down',
      icon: 'Clock',
      gradient: 'from-amber-500 to-orange-600',
      bgLight: 'bg-amber-50',
      textColor: 'text-amber-600',
      sparkline: [pendingCount + 3, pendingCount + 2, pendingCount + 1, pendingCount, pendingCount - 1, pendingCount, pendingCount].map((v) => Math.max(0, v)),
    },
    {
      id: 'kpi-5',
      title: 'Monthly Revenue',
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      subtitle: `from ${successPayments} payments`,
      change: successPayments,
      changeType: 'up',
      icon: 'IndianRupee',
      gradient: 'from-violet-500 to-purple-600',
      bgLight: 'bg-violet-50',
      textColor: 'text-violet-600',
      sparkline: transactions.map((t) => t.amount),
    },
    {
      id: 'kpi-6',
      title: 'Approval Rate',
      value: `${approvalRate.toFixed(1)}%`,
      subtitle: `${approvedCount} of ${totalSubmissions}`,
      change: approvedCount,
      changeType: 'up',
      icon: 'CheckCircle',
      gradient: 'from-green-500 to-emerald-600',
      bgLight: 'bg-green-50',
      textColor: 'text-green-600',
      sparkline: [70, 75, 78, 80, approvalRate - 5, approvalRate - 2, approvalRate],
    },
    {
      id: 'kpi-7',
      title: 'Rejection Rate',
      value: `${rejectionRate.toFixed(1)}%`,
      subtitle: `${rejectedCount} rejected`,
      change: rejectedCount,
      changeType: 'down',
      icon: 'XCircle',
      gradient: 'from-rose-500 to-red-600',
      bgLight: 'bg-rose-50',
      textColor: 'text-rose-600',
      sparkline: [25, 22, 20, 18, rejectionRate + 5, rejectionRate + 2, rejectionRate],
    },
    {
      id: 'kpi-8',
      title: 'Failed Payments',
      value: String(failedPayments),
      subtitle: 'need resolution',
      change: failedPayments,
      changeType: 'down',
      icon: 'AlertTriangle',
      gradient: 'from-slate-500 to-gray-600',
      bgLight: 'bg-slate-50',
      textColor: 'text-slate-600',
      sparkline: [failedPayments + 4, failedPayments + 3, failedPayments + 2, failedPayments + 1, failedPayments, failedPayments, failedPayments],
    },
  ];
}

export const dashboardKPIs = computeKPIs();
