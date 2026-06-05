export interface KPI {
  id: string;
  title: string;
  value: string;
  subtitle?: string;
  change: number;
  changeType: 'up' | 'down';
  icon: string;
  gradient: string;
  bgLight: string;
  textColor: string;
  sparkline: number[];
}

export interface SubmissionTrend {
  month: string;
  submissions: number;
  approvals: number;
  rejections: number;
}

export interface RevenueData {
  month: string;
  revenue: number;
  expenses: number;
}

export interface WorkflowDistribution {
  name: string;
  value: number;
  color: string;
}

export interface VendorPerformance {
  name: string;
  performance: number;
}

export interface Activity {
  id: string;
  type: 'submission' | 'approval' | 'rejection' | 'payment' | 'review';
  message: string;
  time: string;
  user: string;
  avatar: string;
}

export interface Submission {
  id: string;
  customerName: string;
  phone: string;
  formName: string;
  submissionDate: string;
  paymentStatus: 'paid' | 'pending' | 'failed';
  workflowStatus: 'pending' | 'in_review' | 'approved' | 'rejected' | 'waiting' | 'expired';
  currentVendor: string;
  amount: number;
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  designation: string;
  photo: string;
  activeTasks: number;
  approvalRate: number;
  avgResponseTime: string;
  status: 'active' | 'inactive' | 'on_leave';
  department: string;
}

export interface Transaction {
  id: string;
  orderId: string;
  customer: string;
  form: string;
  amount: number;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  date: string;
  paymentMethod: string;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  module: string;
  details: string;
}

export interface Notification {
  id: string;
  type: 'info' | 'warning' | 'success' | 'error';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export interface WorkflowNode {
  id: string;
  label: string;
  status: 'completed' | 'current' | 'pending';
  assignee: string;
}

/* ── KPI computed from actual data ─────────────────────────────────── */

function computeKPIs(): KPI[] {
  const totalVendors = vendors.length;
  const activeVendors = vendors.filter(v => v.status === 'active').length;

  const totalSubmissions = recentSubmissions.length;
  const paidCount = recentSubmissions.filter(s => s.paymentStatus === 'paid').length;

  const approvedCount = recentSubmissions.filter(s => s.workflowStatus === 'approved').length;
  const rejectedCount = recentSubmissions.filter(s => s.workflowStatus === 'rejected').length;
  const pendingCount = recentSubmissions.filter(s => s.workflowStatus === 'pending' || s.workflowStatus === 'waiting').length;
  const inReviewCount = recentSubmissions.filter(s => s.workflowStatus === 'in_review').length;

  const totalRevenue = transactions
    .filter(t => t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const successPayments = transactions.filter(t => t.status === 'completed').length;
  const failedPayments = transactions.filter(t => t.status === 'failed').length;

  const approvalRate = totalSubmissions > 0 ? ((approvedCount / totalSubmissions) * 100) : 0;
  const rejectionRate = totalSubmissions > 0 ? ((rejectedCount / totalSubmissions) * 100) : 0;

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
      sparkline: [1, 2, pendingCount, inReviewCount, 1, 2, 0].map(v => v + 1),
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
      sparkline: [pendingCount + 3, pendingCount + 2, pendingCount + 1, pendingCount, pendingCount - 1, pendingCount, pendingCount].map(v => Math.max(0, v)),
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
      sparkline: transactions.map(t => t.amount),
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

export const submissionTrends: SubmissionTrend[] = [
  { month: 'Jan', submissions: 820, approvals: 710, rejections: 110 },
  { month: 'Feb', submissions: 900, approvals: 790, rejections: 110 },
  { month: 'Mar', submissions: 1050, approvals: 920, rejections: 130 },
  { month: 'Apr', submissions: 980, approvals: 860, rejections: 120 },
  { month: 'May', submissions: 1120, approvals: 980, rejections: 140 },
  { month: 'Jun', submissions: 1200, approvals: 1060, rejections: 140 },
  { month: 'Jul', submissions: 1150, approvals: 1010, rejections: 140 },
  { month: 'Aug', submissions: 1280, approvals: 1130, rejections: 150 },
  { month: 'Sep', submissions: 1350, approvals: 1190, rejections: 160 },
  { month: 'Oct', submissions: 1420, approvals: 1260, rejections: 160 },
  { month: 'Nov', submissions: 1500, approvals: 1340, rejections: 160 },
  { month: 'Dec', submissions: 1177, approvals: 1037, rejections: 140 },
];

export const revenueData: RevenueData[] = [
  { month: 'Jan', revenue: 32000, expenses: 18000 },
  { month: 'Feb', revenue: 35000, expenses: 19500 },
  { month: 'Mar', revenue: 38000, expenses: 20000 },
  { month: 'Apr', revenue: 40000, expenses: 21000 },
  { month: 'May', revenue: 43000, expenses: 22000 },
  { month: 'Jun', revenue: 46000, expenses: 23500 },
  { month: 'Jul', revenue: 44500, expenses: 22800 },
  { month: 'Aug', revenue: 47000, expenses: 24000 },
  { month: 'Sep', revenue: 49000, expenses: 25000 },
  { month: 'Oct', revenue: 51000, expenses: 26000 },
  { month: 'Nov', revenue: 53000, expenses: 27000 },
  { month: 'Dec', revenue: 48520, expenses: 24500 },
];

export const workflowDistribution: WorkflowDistribution[] = [
  { name: 'Pending', value: 35, color: '#f59e0b' },
  { name: 'In Review', value: 25, color: '#3b82f6' },
  { name: 'Approved', value: 30, color: '#22c55e' },
  { name: 'Rejected', value: 10, color: '#ef4444' },
];

export const vendorPerformance: VendorPerformance[] = [
  { name: 'Rajesh Kumar', performance: 98 },
  { name: 'Priya Sharma', performance: 95 },
  { name: 'Amit Patel', performance: 92 },
  { name: 'Sneha Gupta', performance: 89 },
  { name: 'Vikram Singh', performance: 85 },
  { name: 'Ananya Reddy', performance: 78 },
];

export const recentActivity: Activity[] = [
  {
    id: 'act-1',
    type: 'submission',
    message: 'New form submission received from Rahul Mehta for GST Registration',
    time: '2 min ago',
    user: 'Rahul Mehta',
    avatar: 'RM',
  },
  {
    id: 'act-2',
    type: 'approval',
    message: 'PAN Card application approved by Rajesh Kumar',
    time: '15 min ago',
    user: 'Rajesh Kumar',
    avatar: 'RK',
  },
  {
    id: 'act-3',
    type: 'payment',
    message: 'Payment of ₹2,500 received from Priya Sharma',
    time: '32 min ago',
    user: 'Priya Sharma',
    avatar: 'PS',
  },
  {
    id: 'act-4',
    type: 'rejection',
    message: 'Aadhaar correction form rejected - insufficient documents',
    time: '1 hour ago',
    user: 'Vikram Singh',
    avatar: 'VS',
  },
  {
    id: 'act-5',
    type: 'review',
    message: 'Company registration form forwarded to legal team',
    time: '1.5 hours ago',
    user: 'Amit Patel',
    avatar: 'AP',
  },
  {
    id: 'act-6',
    type: 'submission',
    message: 'New form submission from Sneha Gupta for Trademark Registration',
    time: '2 hours ago',
    user: 'Sneha Gupta',
    avatar: 'SG',
  },
  {
    id: 'act-7',
    type: 'approval',
    message: 'FSSAI License renewal approved for Green Foods Pvt Ltd',
    time: '3 hours ago',
    user: 'Ananya Reddy',
    avatar: 'AR',
  },
  {
    id: 'act-8',
    type: 'payment',
    message: 'Payment of ₹4,800 received from Deepak Verma',
    time: '3.5 hours ago',
    user: 'Deepak Verma',
    avatar: 'DV',
  },
  {
    id: 'act-9',
    type: 'review',
    message: 'GST amendment form reviewed and escalated to manager',
    time: '4 hours ago',
    user: 'Neha Joshi',
    avatar: 'NJ',
  },
  {
    id: 'act-10',
    type: 'submission',
    message: 'New form submission from Karan Malhotra for Import License',
    time: '5 hours ago',
    user: 'Karan Malhotra',
    avatar: 'KM',
  },
];

export const recentSubmissions: Submission[] = [
  {
    id: 'SUB-001',
    customerName: 'Rahul Mehta',
    phone: '+91 98765 43210',
    formName: 'GST Registration',
    submissionDate: '2026-06-06',
    paymentStatus: 'paid',
    workflowStatus: 'in_review',
    currentVendor: 'Rajesh Kumar',
    amount: 2500,
  },
  {
    id: 'SUB-002',
    customerName: 'Priya Sharma',
    phone: '+91 87654 32109',
    formName: 'PAN Card Application',
    submissionDate: '2026-06-05',
    paymentStatus: 'paid',
    workflowStatus: 'approved',
    currentVendor: 'Priya Sharma',
    amount: 1200,
  },
  {
    id: 'SUB-003',
    customerName: 'Amit Patel',
    phone: '+91 76543 21098',
    formName: 'Company Registration',
    submissionDate: '2026-06-05',
    paymentStatus: 'paid',
    workflowStatus: 'pending',
    currentVendor: 'Amit Patel',
    amount: 15000,
  },
  {
    id: 'SUB-004',
    customerName: 'Sneha Gupta',
    phone: '+91 65432 10987',
    formName: 'Trademark Registration',
    submissionDate: '2026-06-04',
    paymentStatus: 'pending',
    workflowStatus: 'waiting',
    currentVendor: 'Vikram Singh',
    amount: 8500,
  },
  {
    id: 'SUB-005',
    customerName: 'Vikram Singh',
    phone: '+91 54321 09876',
    formName: 'Aadhaar Correction',
    submissionDate: '2026-06-04',
    paymentStatus: 'failed',
    workflowStatus: 'rejected',
    currentVendor: 'Sneha Gupta',
    amount: 500,
  },
  {
    id: 'SUB-006',
    customerName: 'Ananya Reddy',
    phone: '+91 43210 98765',
    formName: 'FSSAI License',
    submissionDate: '2026-06-03',
    paymentStatus: 'paid',
    workflowStatus: 'approved',
    currentVendor: 'Ananya Reddy',
    amount: 3200,
  },
  {
    id: 'SUB-007',
    customerName: 'Deepak Verma',
    phone: '+91 32109 87654',
    formName: 'GST Amendment',
    submissionDate: '2026-06-03',
    paymentStatus: 'paid',
    workflowStatus: 'in_review',
    currentVendor: 'Rajesh Kumar',
    amount: 1800,
  },
  {
    id: 'SUB-008',
    customerName: 'Neha Joshi',
    phone: '+91 21098 76543',
    formName: 'Partnership Deed',
    submissionDate: '2026-06-02',
    paymentStatus: 'paid',
    workflowStatus: 'approved',
    currentVendor: 'Priya Sharma',
    amount: 4500,
  },
  {
    id: 'SUB-009',
    customerName: 'Karan Malhotra',
    phone: '+91 10987 65432',
    formName: 'Import License',
    submissionDate: '2026-06-02',
    paymentStatus: 'pending',
    workflowStatus: 'pending',
    currentVendor: 'Amit Patel',
    amount: 12000,
  },
  {
    id: 'SUB-010',
    customerName: 'Rohit Agarwal',
    phone: '+91 09876 54321',
    formName: 'MSME Registration',
    submissionDate: '2026-06-01',
    paymentStatus: 'paid',
    workflowStatus: 'expired',
    currentVendor: 'Vikram Singh',
    amount: 750,
  },
];

export const vendors: Vendor[] = [
  {
    id: 'VEN-001',
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@vendor.com',
    designation: 'Senior Consultant',
    photo: 'RK',
    activeTasks: 12,
    approvalRate: 94,
    avgResponseTime: '2.1 hrs',
    status: 'active',
    department: 'Taxation',
  },
  {
    id: 'VEN-002',
    name: 'Priya Sharma',
    email: 'priya.sharma@vendor.com',
    designation: 'Legal Advisor',
    photo: 'PS',
    activeTasks: 8,
    approvalRate: 91,
    avgResponseTime: '1.8 hrs',
    status: 'active',
    department: 'Legal',
  },
  {
    id: 'VEN-003',
    name: 'Amit Patel',
    email: 'amit.patel@vendor.com',
    designation: 'Business Consultant',
    photo: 'AP',
    activeTasks: 15,
    approvalRate: 88,
    avgResponseTime: '3.2 hrs',
    status: 'active',
    department: 'Registration',
  },
  {
    id: 'VEN-004',
    name: 'Sneha Gupta',
    email: 'sneha.gupta@vendor.com',
    designation: 'Compliance Officer',
    photo: 'SG',
    activeTasks: 6,
    approvalRate: 86,
    avgResponseTime: '2.5 hrs',
    status: 'active',
    department: 'Compliance',
  },
  {
    id: 'VEN-005',
    name: 'Vikram Singh',
    email: 'vikram.singh@vendor.com',
    designation: 'Documentation Specialist',
    photo: 'VS',
    activeTasks: 10,
    approvalRate: 82,
    avgResponseTime: '4.0 hrs',
    status: 'active',
    department: 'Documentation',
  },
  {
    id: 'VEN-006',
    name: 'Ananya Reddy',
    email: 'ananya.reddy@vendor.com',
    designation: 'License Consultant',
    photo: 'AR',
    activeTasks: 9,
    approvalRate: 89,
    avgResponseTime: '2.0 hrs',
    status: 'active',
    department: 'Licensing',
  },
  {
    id: 'VEN-007',
    name: 'Karan Malhotra',
    email: 'karan.malhotra@vendor.com',
    designation: 'Tax Consultant',
    photo: 'KM',
    activeTasks: 0,
    approvalRate: 79,
    avgResponseTime: '5.5 hrs',
    status: 'inactive',
    department: 'Taxation',
  },
  {
    id: 'VEN-008',
    name: 'Neha Joshi',
    email: 'neha.joshi@vendor.com',
    designation: 'Senior Advisor',
    photo: 'NJ',
    activeTasks: 4,
    approvalRate: 92,
    avgResponseTime: '1.5 hrs',
    status: 'on_leave',
    department: 'Advisory',
  },
];

export const transactions: Transaction[] = [
  {
    id: 'TXN-001',
    orderId: 'ORD-2026-1201',
    customer: 'Rahul Mehta',
    form: 'GST Registration',
    amount: 2500,
    status: 'completed',
    date: '2026-06-06',
    paymentMethod: 'UPI',
  },
  {
    id: 'TXN-002',
    orderId: 'ORD-2026-1198',
    customer: 'Priya Sharma',
    form: 'PAN Card Application',
    amount: 1200,
    status: 'completed',
    date: '2026-06-05',
    paymentMethod: 'Credit Card',
  },
  {
    id: 'TXN-003',
    orderId: 'ORD-2026-1195',
    customer: 'Amit Patel',
    form: 'Company Registration',
    amount: 15000,
    status: 'completed',
    date: '2026-06-05',
    paymentMethod: 'Net Banking',
  },
  {
    id: 'TXN-004',
    orderId: 'ORD-2026-1190',
    customer: 'Sneha Gupta',
    form: 'Trademark Registration',
    amount: 8500,
    status: 'pending',
    date: '2026-06-04',
    paymentMethod: 'UPI',
  },
  {
    id: 'TXN-005',
    orderId: 'ORD-2026-1187',
    customer: 'Vikram Singh',
    form: 'Aadhaar Correction',
    amount: 500,
    status: 'failed',
    date: '2026-06-04',
    paymentMethod: 'Debit Card',
  },
  {
    id: 'TXN-006',
    orderId: 'ORD-2026-1182',
    customer: 'Ananya Reddy',
    form: 'FSSAI License',
    amount: 3200,
    status: 'completed',
    date: '2026-06-03',
    paymentMethod: 'UPI',
  },
  {
    id: 'TXN-007',
    orderId: 'ORD-2026-1178',
    customer: 'Deepak Verma',
    form: 'GST Amendment',
    amount: 1800,
    status: 'completed',
    date: '2026-06-03',
    paymentMethod: 'Credit Card',
  },
  {
    id: 'TXN-008',
    orderId: 'ORD-2026-1175',
    customer: 'Neha Joshi',
    form: 'Partnership Deed',
    amount: 4500,
    status: 'completed',
    date: '2026-06-02',
    paymentMethod: 'Net Banking',
  },
  {
    id: 'TXN-009',
    orderId: 'ORD-2026-1170',
    customer: 'Karan Malhotra',
    form: 'Import License',
    amount: 12000,
    status: 'pending',
    date: '2026-06-02',
    paymentMethod: 'UPI',
  },
  {
    id: 'TXN-010',
    orderId: 'ORD-2026-1165',
    customer: 'Rohit Agarwal',
    form: 'MSME Registration',
    amount: 750,
    status: 'refunded',
    date: '2026-06-01',
    paymentMethod: 'Debit Card',
  },
];

export const auditLogs: AuditLog[] = [
  {
    id: 'LOG-001',
    user: 'Admin',
    action: 'Login',
    timestamp: '2026-06-06 09:15:00',
    module: 'Authentication',
    details: 'Admin logged in from IP 192.168.1.100',
  },
  {
    id: 'LOG-002',
    user: 'Rajesh Kumar',
    action: 'Form Approved',
    timestamp: '2026-06-06 10:30:00',
    module: 'Workflow',
    details: 'PAN Card Application SUB-002 approved',
  },
  {
    id: 'LOG-003',
    user: 'System',
    action: 'Payment Received',
    timestamp: '2026-06-06 11:45:00',
    module: 'Payments',
    details: '₹2,500 received via UPI for SUB-001',
  },
  {
    id: 'LOG-004',
    user: 'Vikram Singh',
    action: 'Form Rejected',
    timestamp: '2026-06-06 12:20:00',
    module: 'Workflow',
    details: 'Aadhaar Correction SUB-005 rejected - missing documents',
  },
  {
    id: 'LOG-005',
    user: 'Admin',
    action: 'Vendor Updated',
    timestamp: '2026-06-05 14:10:00',
    module: 'Vendors',
    details: 'Vendor VEN-007 status changed to inactive',
  },
  {
    id: 'LOG-006',
    user: 'Priya Sharma',
    action: 'Form Approved',
    timestamp: '2026-06-05 15:30:00',
    module: 'Workflow',
    details: 'Partnership Deed SUB-008 approved',
  },
  {
    id: 'LOG-007',
    user: 'System',
    action: 'Invoice Generated',
    timestamp: '2026-06-05 16:00:00',
    module: 'Billing',
    details: 'Invoice INV-2026-0456 generated for ORD-2026-1198',
  },
  {
    id: 'LOG-008',
    user: 'Amit Patel',
    action: 'Form Assigned',
    timestamp: '2026-06-05 16:45:00',
    module: 'Workflow',
    details: 'Company Registration SUB-003 assigned to Amit Patel',
  },
  {
    id: 'LOG-009',
    user: 'Admin',
    action: 'Report Exported',
    timestamp: '2026-06-04 17:30:00',
    module: 'Reports',
    details: 'Monthly revenue report exported for May 2026',
  },
  {
    id: 'LOG-010',
    user: 'Ananya Reddy',
    action: 'Form Approved',
    timestamp: '2026-06-04 18:15:00',
    module: 'Workflow',
    details: 'FSSAI License SUB-006 approved',
  },
];

export const notifications: Notification[] = [
  {
    id: 'NTF-001',
    type: 'info',
    title: 'New Submission Received',
    message: 'Rahul Mehta has submitted a new GST Registration form.',
    time: '2 min ago',
    read: false,
  },
  {
    id: 'NTF-002',
    type: 'success',
    title: 'Payment Confirmed',
    message: 'Payment of ₹2,500 received from Rahul Mehta via UPI.',
    time: '5 min ago',
    read: false,
  },
  {
    id: 'NTF-003',
    type: 'warning',
    title: 'Pending Review',
    message: '67 forms are pending review. Please assign vendors.',
    time: '15 min ago',
    read: false,
  },
  {
    id: 'NTF-004',
    type: 'error',
    title: 'Payment Failed',
    message: 'Payment of ₹500 failed for Vikram Singh (Aadhaar Correction).',
    time: '1 hour ago',
    read: true,
  },
  {
    id: 'NTF-005',
    type: 'success',
    title: 'Form Approved',
    message: 'PAN Card Application SUB-002 has been approved by Rajesh Kumar.',
    time: '1.5 hours ago',
    read: true,
  },
  {
    id: 'NTF-006',
    type: 'info',
    title: 'Vendor Status Update',
    message: 'Karan Malhotra has been marked as inactive.',
    time: '2 hours ago',
    read: true,
  },
  {
    id: 'NTF-007',
    type: 'warning',
    title: 'Workflow Escalation',
    message: 'GST Amendment SUB-007 has been escalated to manager.',
    time: '3 hours ago',
    read: true,
  },
  {
    id: 'NTF-008',
    type: 'success',
    title: 'Form Approved',
    message: 'FSSAI License SUB-006 has been approved.',
    time: '4 hours ago',
    read: true,
  },
  {
    id: 'NTF-009',
    type: 'info',
    title: 'New Vendor Registration',
    message: 'Neha Joshi has registered as a new vendor.',
    time: '5 hours ago',
    read: true,
  },
  {
    id: 'NTF-010',
    type: 'warning',
    title: 'Subscription Expiring',
    message: 'Your Pro subscription expires in 3 days. Renew now.',
    time: '6 hours ago',
    read: false,
  },
];

export const workflowNodes: WorkflowNode[] = [
  {
    id: 'node-1',
    label: 'Customer Submission',
    status: 'completed',
    assignee: 'System',
  },
  {
    id: 'node-2',
    label: 'CA Review',
    status: 'current',
    assignee: 'Rajesh Kumar',
  },
  {
    id: 'node-3',
    label: 'Legal Review',
    status: 'pending',
    assignee: 'Priya Sharma',
  },
  {
    id: 'node-4',
    label: 'Manager Approval',
    status: 'pending',
    assignee: 'Admin',
  },
  {
    id: 'node-5',
    label: 'Final Completion',
    status: 'pending',
    assignee: 'System',
  },
];

export const dashboardKPIs: KPI[] = computeKPIs();
