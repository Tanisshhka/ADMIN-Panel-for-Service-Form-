/* ── KPI / Dashboard Stats ───────────────────────────────────────────── */

export type KpiTrend = "up" | "down" | "flat";

export interface KpiData {
  id: string;
  title: string;
  value: number;
  previousValue?: number;
  change?: number;
  trend: KpiTrend;
  format?: "currency" | "number" | "percent";
  icon?: string;
  description?: string;
}

/* ── Submission / Customer Response ──────────────────────────────────── */

export type SubmissionStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "waiting"
  | "expired";

export interface Submission {
  id: string;
  customerId: string;
  customerName: string;
  serviceType: string;
  status: SubmissionStatus;
  submittedAt: string;
  updatedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  notes?: string;
  formData: Record<string, unknown>;
}

export interface CustomerResponse {
  id: string;
  submissionId: string;
  customerId: string;
  customerName: string;
  serviceType: string;
  status: SubmissionStatus;
  responses: Record<string, unknown>;
  submittedAt: string;
  lastUpdated: string;
  documents?: UploadedDocument[];
}

export interface UploadedDocument {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: string;
}

/* ── Vendor ──────────────────────────────────────────────────────────── */

export type VendorStatus = "active" | "inactive" | "suspended" | "pending";

export interface Vendor {
  id: string;
  name: string;
  email: string;
  phone: string;
  serviceCategories: string[];
  status: VendorStatus;
  rating: number;
  totalContracts: number;
  joinDate: string;
  address?: VendorAddress;
  documents?: UploadedDocument[];
}

export interface VendorAddress {
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

/* ── Workflow ────────────────────────────────────────────────────────── */

export type WorkflowStatus = "draft" | "active" | "paused" | "completed";
export type NodeType = "start" | "approval" | "review" | "action" | "condition" | "end";
export type NodeStatus = "pending" | "in_progress" | "completed" | "skipped" | "blocked";

export interface Workflow {
  id: string;
  name: string;
  description: string;
  status: WorkflowStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  nodes: WorkflowNode[];
  submissionId?: string;
  currentNodeId?: string;
}

export interface WorkflowNode {
  id: string;
  workflowId: string;
  type: NodeType;
  label: string;
  assignee?: string;
  assigneeRole?: string;
  status: NodeStatus;
  order: number;
  metadata?: Record<string, unknown>;
  startedAt?: string;
  completedAt?: string;
}

/* ── Payment / Transaction ───────────────────────────────────────────── */

export type PaymentMethod = "upi" | "netbanking" | "card" | "cash" | "cheque";
export type TransactionStatus = "success" | "pending" | "failed" | "refunded";

export interface Payment {
  id: string;
  submissionId: string;
  customerId: string;
  customerName: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: TransactionStatus;
  transactionId?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Transaction {
  id: string;
  paymentId: string;
  type: "debit" | "credit" | "refund";
  amount: number;
  balance: number;
  description: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

/* ── Audit Log ───────────────────────────────────────────────────────── */

export type AuditAction =
  | "created"
  | "updated"
  | "deleted"
  | "approved"
  | "rejected"
  | "submitted"
  | "login"
  | "logout"
  | "exported";

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: AuditAction;
  resource: string;
  resourceId: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
}

/* ── Notification ────────────────────────────────────────────────────── */

export type NotificationType = "info" | "success" | "warning" | "error";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

/* ── Chart Data ──────────────────────────────────────────────────────── */

export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface TimeSeriesPoint {
  date: string;
  value: number;
  series?: string;
}

export interface ChartDataset {
  label: string;
  data: number[];
  color?: string;
  borderColor?: string;
  backgroundColor?: string;
  fill?: boolean;
}

export interface ChartConfig {
  type: "line" | "bar" | "pie" | "doughnut" | "area";
  title?: string;
  datasets: ChartDataset[];
  labels: string[];
  options?: Record<string, unknown>;
}

/* ── Activity Feed ───────────────────────────────────────────────────── */

export type ActivityType =
  | "submission"
  | "approval"
  | "rejection"
  | "payment"
  | "workflow"
  | "system"
  | "comment";

export interface ActivityFeedItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  user: {
    id: string;
    name: string;
    avatar?: string;
  };
  timestamp: string;
  metadata?: Record<string, unknown>;
  actionUrl?: string;
}
