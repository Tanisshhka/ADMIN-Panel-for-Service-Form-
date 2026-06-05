import React, { useState, useMemo } from "react";
import {
  Search,
  Filter,
  Download,
  ChevronDown,
  ChevronRight,
  Phone,
  Mail,
  Calendar,
  Eye,
  MoreVertical,
  FileText,
  ArrowUpDown,
  X,
  Check,
  ChevronLeft,
} from "lucide-react";
import { cn, formatCurrency, formatDate, getInitials } from "../lib/utils";
import { recentSubmissions, type Submission } from "../data/mock-data";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card, { CardHeader, CardBody } from "../components/ui/Card";

const PAYMENT_STATUS_MAP: Record<Submission["paymentStatus"], { variant: "success" | "warning" | "danger"; label: string }> = {
  paid: { variant: "success", label: "Paid" },
  pending: { variant: "warning", label: "Pending" },
  failed: { variant: "danger", label: "Failed" },
};

const WORKFLOW_STATUS_MAP: Record<
  Submission["workflowStatus"],
  { variant: "success" | "info" | "warning" | "danger" | "neutral"; label: string }
> = {
  approved: { variant: "success", label: "Approved" },
  in_review: { variant: "info", label: "In Review" },
  pending: { variant: "warning", label: "Pending" },
  rejected: { variant: "danger", label: "Rejected" },
  waiting: { variant: "info", label: "Waiting" },
  expired: { variant: "neutral", label: "Expired" },
};

const STATUS_OPTIONS = ["All", "Pending", "In Review", "Approved", "Rejected"] as const;
const PAYMENT_OPTIONS = ["All", "Paid", "Pending", "Failed"] as const;

const MOCK_DOCUMENTS = [
  { name: "identity_proof.pdf", size: "2.4 MB", type: "PDF" },
  { name: "address_proof.pdf", size: "1.8 MB", type: "PDF" },
  { name: "photo.jpg", size: "340 KB", type: "Image" },
];

const MOCK_VENDOR_TIMELINE = [
  { vendor: "Rajesh Kumar", action: "Received for review", date: "Jun 6, 2026 10:30 AM", status: "completed" as const },
  { vendor: "Rajesh Kumar", action: "Documents verified", date: "Jun 6, 2026 2:15 PM", status: "completed" as const },
  { vendor: "Priya Sharma", action: "Legal review started", date: "Jun 6, 2026 4:00 PM", status: "current" as const },
  { vendor: "Admin", action: "Final approval", date: "Pending", status: "pending" as const },
];

const MOCK_WORKFLOW_STEPS = [
  { step: "Form Submitted", assignee: "System", completed: true },
  { step: "CA Review", assignee: "Rajesh Kumar", completed: true },
  { step: "Legal Review", assignee: "Priya Sharma", completed: false, current: true },
  { step: "Manager Approval", assignee: "Admin", completed: false },
  { step: "Completion", assignee: "System", completed: false },
];

const TOTAL_SUBMISSIONS = 156;

function CustomerResponses() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [paymentFilter, setPaymentFilter] = useState<string>("All");
  const [dateRange, setDateRange] = useState<string>("");
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState<"formData" | "documents" | "vendorTimeline" | "workflowHistory">("formData");
  const [showFilters, setShowFilters] = useState(false);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc" | null>(null);

  const pageSize = 10;

  const hasActiveFilters = searchQuery !== "" || statusFilter !== "All" || paymentFilter !== "All" || dateRange !== "";

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setPaymentFilter("All");
    setDateRange("");
  };

  const filteredData = useMemo(() => {
    let result = [...recentSubmissions];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          s.customerName.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q) ||
          s.formName.toLowerCase().includes(q) ||
          s.phone.includes(q)
      );
    }

    if (statusFilter !== "All") {
      const key = statusFilter.toLowerCase().replace(" ", "_");
      result = result.filter((s) => s.workflowStatus === key);
    }

    if (paymentFilter !== "All") {
      const key = paymentFilter.toLowerCase();
      result = result.filter((s) => s.paymentStatus === key);
    }

    return result;
  }, [searchQuery, statusFilter, paymentFilter]);

  const sortedData = useMemo(() => {
    if (!sortKey || !sortDir) return filteredData;
    return [...filteredData].sort((a, b) => {
      const aVal = a[sortKey as keyof Submission];
      const bVal = b[sortKey as keyof Submission];
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      const cmp = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filteredData, sortKey, sortDir]);

  const totalPages = Math.ceil(sortedData.length / pageSize);
  const paginatedData = sortedData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const allPageIds = paginatedData.map((s) => s.id);
  const allSelected = allPageIds.length > 0 && allPageIds.every((id) => selectedRows.has(id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedRows((prev) => {
        const next = new Set(prev);
        allPageIds.forEach((id) => next.delete(id));
        return next;
      });
    } else {
      setSelectedRows((prev) => {
        const next = new Set(prev);
        allPageIds.forEach((id) => next.add(id));
        return next;
      });
    }
  };

  const toggleRow = (id: string) => {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedRow((prev) => (prev === id ? null : id));
    setActiveTab("formData");
  };

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : sortDir === "desc" ? null : "asc");
      if (sortDir === "desc") setSortKey(null);
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setCurrentPage(1);
  };

  const pageStart = (currentPage - 1) * pageSize + 1;
  const pageEnd = Math.min(currentPage * pageSize, sortedData.length);

  const visiblePages = useMemo(() => {
    const pages: (number | string)[] = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) {
        if (pages.length > 0 && typeof pages[pages.length - 1] === "number" && i - (pages[pages.length - 1] as number) > 1) {
          pages.push("...");
        }
        pages.push(i);
      }
    }
    return pages;
  }, [currentPage, totalPages]);

  const SortIcon = ({ column }: { column: string }) => (
    <ArrowUpDown className={cn("h-3.5 w-3.5 ml-1 shrink-0", sortKey === column ? "text-blue-600" : "text-gray-300 dark:text-gray-600")} />
  );

  const expandedTabs = [
    { id: "formData" as const, label: "Full Form Data", icon: <FileText className="h-4 w-4" /> },
    { id: "documents" as const, label: "Uploaded Documents", icon: <FileText className="h-4 w-4" /> },
    { id: "vendorTimeline" as const, label: "Vendor Timeline", icon: <Calendar className="h-4 w-4" /> },
    { id: "workflowHistory" as const, label: "Workflow History", icon: <ChevronRight className="h-4 w-4" /> },
  ];

  const renderExpandedContent = (submission: Submission) => {
    if (activeTab === "formData") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: "Customer Name", value: submission.customerName },
            { label: "Phone", value: submission.phone },
            { label: "Email", value: "customer@example.com" },
            { label: "Form Type", value: submission.formName },
            { label: "Submission Date", value: formatDate(submission.submissionDate) },
            { label: "Amount", value: formatCurrency(submission.amount) },
            { label: "Payment Status", value: PAYMENT_STATUS_MAP[submission.paymentStatus].label },
            { label: "Workflow Status", value: WORKFLOW_STATUS_MAP[submission.workflowStatus].label },
            { label: "Current Vendor", value: submission.currentVendor },
          ].map((field) => (
            <div key={field.label} className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-3">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{field.label}</span>
              <p className="mt-1 text-sm font-medium text-gray-900 dark:text-gray-100">{field.value}</p>
            </div>
          ))}
        </div>
      );
    }

    if (activeTab === "documents") {
      return (
        <div className="space-y-2">
          {MOCK_DOCUMENTS.map((doc) => (
            <div key={doc.name} className="flex items-center justify-between rounded-lg border border-gray-200 dark:border-gray-700 p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/30">
                  <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{doc.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{doc.type} • {doc.size}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      );
    }

    if (activeTab === "vendorTimeline") {
      return (
        <div className="relative ml-3">
          {MOCK_VENDOR_TIMELINE.map((item, idx) => (
            <div key={idx} className="relative flex gap-4 pb-6 last:pb-0">
              {idx < MOCK_VENDOR_TIMELINE.length - 1 && (
                <div className="absolute left-[7px] top-4 h-full w-0.5 bg-gray-200 dark:bg-gray-700" />
              )}
              <div className={cn(
                "relative mt-1 h-4 w-4 shrink-0 rounded-full border-2",
                item.status === "completed" && "border-green-500 bg-green-500",
                item.status === "current" && "border-blue-500 bg-blue-500",
                item.status === "pending" && "border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-800",
              )} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.action}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{item.vendor} • {item.date}</p>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (activeTab === "workflowHistory") {
      return (
        <div className="space-y-1">
          {MOCK_WORKFLOW_STEPS.map((step, idx) => (
            <div key={idx} className={cn(
              "flex items-center gap-3 rounded-lg p-3 transition-colors",
              step.completed && "bg-green-50 dark:bg-green-900/10",
              (step as { current?: boolean }).current && "bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800",
              !step.completed && !(step as { current?: boolean }).current && "bg-gray-50 dark:bg-gray-700/30 opacity-60",
            )}>
              <div className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium",
                step.completed && "bg-green-500 text-white",
                (step as { current?: boolean }).current && "bg-blue-500 text-white",
                !step.completed && !(step as { current?: boolean }).current && "bg-gray-300 text-gray-600 dark:bg-gray-600 dark:text-gray-400",
              )}>
                {step.completed ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{step.step}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{step.assignee}</p>
              </div>
              <span className={cn(
                "text-xs font-medium",
                step.completed && "text-green-600 dark:text-green-400",
                (step as { current?: boolean }).current && "text-blue-600 dark:text-blue-400",
                !step.completed && !(step as { current?: boolean }).current && "text-gray-400 dark:text-gray-500",
              )}>
                {step.completed ? "Done" : (step as { current?: boolean }).current ? "In Progress" : "Pending"}
              </span>
            </div>
          ))}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">
              Customer Responses
              <span className="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">
                ({TOTAL_SUBMISSIONS})
              </span>
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage and track all customer form submissions
            </p>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <Card className="mb-6">
        <CardBody className="p-4 space-y-4">
          {/* Search + Export Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 w-full sm:max-w-[320px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                placeholder="Search submissions..."
                className="block w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-10 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20"
              />
              {searchQuery && (
                <button
                  onClick={() => { setSearchQuery(""); setCurrentPage(1); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                icon={<Filter className="h-4 w-4" />}
                onClick={() => setShowFilters(!showFilters)}
                className={cn(showFilters && "border-blue-300 bg-blue-50 dark:border-blue-600 dark:bg-blue-900/20")}
              >
                Filters
                <ChevronDown className={cn("h-4 w-4 transition-transform", showFilters && "rotate-180")} />
              </Button>

              <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={() => alert('Exported ' + filteredData.length + ' records as CSV!')}>
                Export CSV
              </Button>
              <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={() => alert('Exported ' + filteredData.length + ' records as Excel!')}>
                Export Excel
              </Button>
            </div>
          </div>

          {/* Filter Row */}
          {showFilters && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 pt-2 border-t border-gray-100 dark:border-gray-700">
              <div className="w-full sm:w-44">
                <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Status</label>
                <div className="relative">
                  <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                    className="w-full appearance-none rounded-lg border border-gray-300 bg-white py-2 pl-3 pr-8 text-sm text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:focus:border-blue-400"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                </div>
              </div>

              <div className="w-full sm:w-44">
                <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Payment Status</label>
                <div className="relative">
                  <select
                    value={paymentFilter}
                    onChange={(e) => { setPaymentFilter(e.target.value); setCurrentPage(1); }}
                    className="w-full appearance-none rounded-lg border border-gray-300 bg-white py-2 pl-3 pr-8 text-sm text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:focus:border-blue-400"
                  >
                    {PAYMENT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                </div>
              </div>

              <div className="w-full sm:w-48">
                <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Date Range</label>
                <div className="relative">
                  <input
                    type="date"
                    value={dateRange}
                    onChange={(e) => { setDateRange(e.target.value); setCurrentPage(1); }}
                    className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-3 pr-3 text-sm text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:focus:border-blue-400"
                  />
                </div>
              </div>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" icon={<X className="h-4 w-4" />} onClick={clearFilters} className="mt-4 sm:mt-5 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20">
                  Clear filters
                </Button>
              )}
            </div>
          )}

          {/* Bulk Actions Bar */}
          {selectedRows.size > 0 && (
            <div className="flex items-center gap-3 rounded-lg bg-blue-50 px-4 py-2.5 dark:bg-blue-900/20">
              <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                {selectedRows.size} item{selectedRows.size > 1 ? "s" : ""} selected
              </span>
              <div className="flex items-center gap-2 ml-auto">
                <Button variant="ghost" size="sm" icon={<Download className="h-4 w-4" />} onClick={() => alert('Exported ' + selectedRows.size + ' selected records!')}>
                  Export Selected
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setSelectedRows(new Set())} className="text-gray-500">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Desktop Table */}
      <Card className="hidden lg:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900/50 sticky top-0 z-10">
                <th className="w-12 px-4 py-3">
                  <button
                    onClick={toggleSelectAll}
                    className={cn(
                      "flex h-4.5 w-4.5 items-center justify-center rounded border transition-colors",
                      allSelected
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-800"
                    )}
                  >
                    {allSelected && <Check className="h-3 w-3" />}
                  </button>
                </th>
                <th
                  className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400 cursor-pointer select-none hover:text-gray-900 dark:hover:text-gray-200"
                  onClick={() => handleSort("id")}
                >
                  <div className="flex items-center">Submission ID <SortIcon column="id" /></div>
                </th>
                <th
                  className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400 cursor-pointer select-none hover:text-gray-900 dark:hover:text-gray-200"
                  onClick={() => handleSort("customerName")}
                >
                  <div className="flex items-center">Customer Name <SortIcon column="customerName" /></div>
                </th>
                <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Phone</th>
                <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Service/Form</th>
                <th
                  className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400 cursor-pointer select-none hover:text-gray-900 dark:hover:text-gray-200"
                  onClick={() => handleSort("submissionDate")}
                >
                  <div className="flex items-center">Date <SortIcon column="submissionDate" /></div>
                </th>
                <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Payment</th>
                <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Workflow</th>
                <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Vendor</th>
                <th className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    No submissions match your filters.
                  </td>
                </tr>
              ) : (
                paginatedData.map((sub) => {
                  const isExpanded = expandedRow === sub.id;
                  const payment = PAYMENT_STATUS_MAP[sub.paymentStatus];
                  const workflow = WORKFLOW_STATUS_MAP[sub.workflowStatus];

                  return (
                    <React.Fragment key={sub.id}>
                      <tr
                        className={cn(
                          "border-b border-gray-100 transition-colors dark:border-gray-700/50 cursor-pointer",
                          isExpanded && "bg-blue-50/50 dark:bg-blue-900/10",
                          selectedRows.has(sub.id) && !isExpanded && "bg-gray-50 dark:bg-gray-800/50",
                          !isExpanded && "hover:bg-gray-50 dark:hover:bg-gray-700/50"
                        )}
                        onClick={() => toggleExpand(sub.id)}
                      >
                        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => toggleRow(sub.id)}
                            className={cn(
                              "flex h-4.5 w-4.5 items-center justify-center rounded border transition-colors",
                              selectedRows.has(sub.id)
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-800"
                            )}
                          >
                            {selectedRows.has(sub.id) && <Check className="h-3 w-3" />}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-mono text-sm font-medium text-gray-900 dark:text-gray-100">
                            {sub.id}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                              {getInitials(sub.customerName)}
                            </div>
                            <span className="font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">
                              {sub.customerName}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-gray-600 dark:text-gray-400 whitespace-nowrap">{sub.phone}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-gray-600 dark:text-gray-400 whitespace-nowrap">{sub.formName}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-gray-600 dark:text-gray-400 whitespace-nowrap">{formatDate(sub.submissionDate)}</span>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={payment.variant} dot>
                            {payment.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={workflow.variant} dot>
                            {workflow.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-gray-600 dark:text-gray-400 whitespace-nowrap">{sub.currentVendor}</span>
                        </td>
                        <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => toggleExpand(sub.id)}
                              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300 transition-colors"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button onClick={() => alert('More options coming soon!')} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300 transition-colors">
                              <MoreVertical className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr>
                          <td colSpan={10} className="bg-gray-50/80 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                            <div className="px-6 py-4">
                              {/* Expanded Tabs */}
                              <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700 mb-4 -mx-6 px-6">
                                {expandedTabs.map((tab) => (
                                  <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={cn(
                                      "inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium transition-colors -mb-px",
                                      activeTab === tab.id
                                        ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                                        : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:text-gray-300"
                                    )}
                                  >
                                    {tab.icon}
                                    {tab.label}
                                  </button>
                                ))}
                              </div>
                              {renderExpandedContent(sub)}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {sortedData.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-gray-200 px-4 py-3 dark:border-gray-700 gap-3">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Showing {pageStart}-{pageEnd} of {sortedData.length} results
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              {visiblePages.map((p, i) =>
                typeof p === "string" ? (
                  <span key={`ellipsis-${i}`} className="px-2 py-1 text-gray-400">...</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p)}
                    className={cn(
                      "min-w-[36px] rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                      p === currentPage
                        ? "bg-blue-600 text-white dark:bg-blue-500"
                        : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                    )}
                  >
                    {p}
                  </button>
                )
              )}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Mobile Card Layout */}
      <div className="lg:hidden space-y-4">
        {paginatedData.length === 0 ? (
          <Card>
            <CardBody className="py-12 text-center text-gray-500 dark:text-gray-400">
              No submissions match your filters.
            </CardBody>
          </Card>
        ) : (
          paginatedData.map((sub) => {
            const payment = PAYMENT_STATUS_MAP[sub.paymentStatus];
            const workflow = WORKFLOW_STATUS_MAP[sub.workflowStatus];
            const isExpanded = expandedRow === sub.id;

            return (
              <Card key={sub.id}>
                <CardBody className="p-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleRow(sub.id)}
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors",
                          selectedRows.has(sub.id)
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-800"
                        )}
                      >
                        {selectedRows.has(sub.id) && <Check className="h-3 w-3" />}
                      </button>
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                        {getInitials(sub.customerName)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">{sub.customerName}</p>
                        <p className="text-xs font-mono text-gray-500 dark:text-gray-400">{sub.id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleExpand(sub.id)}
                        className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button onClick={() => alert('More options coming soon!')} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm mb-3">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400 text-xs">Phone</span>
                      <p className="text-gray-900 dark:text-gray-100 flex items-center gap-1 mt-0.5">
                        <Phone className="h-3 w-3 text-gray-400" /> {sub.phone}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400 text-xs">Form</span>
                      <p className="text-gray-900 dark:text-gray-100 mt-0.5">{sub.formName}</p>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400 text-xs">Date</span>
                      <p className="text-gray-900 dark:text-gray-100 flex items-center gap-1 mt-0.5">
                        <Calendar className="h-3 w-3 text-gray-400" /> {formatDate(sub.submissionDate)}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400 text-xs">Vendor</span>
                      <p className="text-gray-900 dark:text-gray-100 mt-0.5">{sub.currentVendor}</p>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                    <Badge variant={payment.variant} dot>{payment.label}</Badge>
                    <Badge variant={workflow.variant} dot>{workflow.label}</Badge>
                    <span className="ml-auto text-sm font-medium text-gray-900 dark:text-gray-100">
                      {formatCurrency(sub.amount)}
                    </span>
                  </div>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700 mb-4 -mx-1 overflow-x-auto">
                        {expandedTabs.map((tab) => (
                          <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                              "inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium transition-colors -mb-px whitespace-nowrap",
                              activeTab === tab.id
                                ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                                : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400"
                            )}
                          >
                            {tab.icon}
                            <span className="hidden sm:inline">{tab.label}</span>
                          </button>
                        ))}
                      </div>
                      {renderExpandedContent(sub)}
                    </div>
                  )}
                </CardBody>
              </Card>
            );
          })
        )}

        {/* Mobile Pagination */}
        {sortedData.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-1">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Showing {pageStart}-{pageEnd} of {sortedData.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-gray-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {visiblePages.map((p, i) =>
                typeof p === "string" ? (
                  <span key={`mob-ellipsis-${i}`} className="px-1 text-gray-400">...</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p)}
                    className={cn(
                      "min-w-[36px] rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                      p === currentPage
                        ? "bg-blue-600 text-white dark:bg-blue-500"
                        : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                    )}
                  >
                    {p}
                  </button>
                )
              )}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-gray-700"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomerResponses;
