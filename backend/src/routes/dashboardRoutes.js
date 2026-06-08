import express from "express";
import db from "../db.js";

const router = express.Router();

router.get("/dashboard", async (req, res) => {
  try {
    const totalVendors = (await db.prepare("SELECT COUNT(*) AS count FROM vendors").get())?.count || 0;
    const activeVendors = (await db.prepare("SELECT COUNT(*) AS count FROM vendors WHERE status = 'active'").get())?.count || 0;
    const totalSubmissions = (await db.prepare("SELECT COUNT(*) AS count FROM submissions").get())?.count || 0;
    const paidCount = (await db.prepare("SELECT COUNT(*) AS count FROM submissions WHERE payment_status = 'paid'").get())?.count || 0;
    const approvedCount = (await db.prepare("SELECT COUNT(*) AS count FROM submissions WHERE workflow_status = 'approved'").get())?.count || 0;
    const rejectedCount = (await db.prepare("SELECT COUNT(*) AS count FROM submissions WHERE workflow_status = 'rejected'").get())?.count || 0;
    const pendingCount = (await db.prepare("SELECT COUNT(*) AS count FROM submissions WHERE workflow_status IN ('pending', 'waiting', 'in_review')").get())?.count || 0;
    const totalRevenue = (await db.prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM transactions WHERE status = 'completed'").get())?.total || 0;
    const successPayments = (await db.prepare("SELECT COUNT(*) AS count FROM transactions WHERE status = 'completed'").get())?.count || 0;
    const failedPayments = (await db.prepare("SELECT COUNT(*) AS count FROM transactions WHERE status = 'failed'").get())?.count || 0;

    const approvalRate = totalSubmissions > 0 ? (approvedCount / totalSubmissions) * 100 : 0;
    const rejectionRate = totalSubmissions > 0 ? (rejectedCount / totalSubmissions) * 100 : 0;

    res.json({
      kpis: [
        {
          id: "kpi-1",
          title: "Total Vendors",
          value: String(totalVendors),
          subtitle: `${activeVendors} active`,
          change: activeVendors,
          changeType: "up",
          icon: "Store",
        },
        {
          id: "kpi-2",
          title: "Total Submissions",
          value: String(totalSubmissions),
          subtitle: `${paidCount} paid`,
          change: paidCount,
          changeType: "up",
          icon: "Inbox",
        },
        {
          id: "kpi-3",
          title: "Active Workflows",
          value: String(pendingCount),
          subtitle: `${pendingCount} active`,
          change: pendingCount,
          changeType: "up",
          icon: "Workflow",
        },
        {
          id: "kpi-4",
          title: "Pending Reviews",
          value: String(pendingCount),
          subtitle: "needs attention",
          change: pendingCount,
          changeType: "down",
          icon: "Clock",
        },
        {
          id: "kpi-5",
          title: "Monthly Revenue",
          value: `₹${totalRevenue.toLocaleString("en-IN")}`,
          subtitle: `from ${successPayments} payments`,
          change: successPayments,
          changeType: "up",
          icon: "IndianRupee",
        },
        {
          id: "kpi-6",
          title: "Approval Rate",
          value: `${approvalRate.toFixed(1)}%`,
          subtitle: `${approvedCount} of ${totalSubmissions}`,
          change: approvedCount,
          changeType: "up",
          icon: "CheckCircle",
        },
        {
          id: "kpi-7",
          title: "Rejection Rate",
          value: `${rejectionRate.toFixed(1)}%`,
          subtitle: `${rejectedCount} rejected`,
          change: rejectedCount,
          changeType: "down",
          icon: "XCircle",
        },
        {
          id: "kpi-8",
          title: "Failed Payments",
          value: String(failedPayments),
          subtitle: "need resolution",
          change: failedPayments,
          changeType: "down",
          icon: "AlertTriangle",
        },
      ],
      submissionTrends: (await db.prepare("SELECT month, submissions, approvals, rejections FROM submission_trends ORDER BY id ASC").all()).map((item) => ({
        month: item.month,
        submissions: item.submissions,
        approvals: item.approvals,
        rejections: item.rejections,
      })),
      revenueData: await db.prepare("SELECT month, revenue, expenses FROM revenue_data ORDER BY id ASC").all(),
      workflowDistribution: await db.prepare("SELECT name, value, color FROM workflow_distribution ORDER BY id ASC").all(),
      vendorPerformance: await db.prepare("SELECT name, performance FROM vendor_performance ORDER BY id ASC").all(),
      recentActivity: await db.prepare("SELECT id, type, message, time, user, avatar FROM recent_activity ORDER BY id ASC").all(),
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
});

router.get("/workflow", async (req, res) => {
  try {
    const nodes = await db.prepare("SELECT * FROM workflow_nodes ORDER BY id ASC").all();
    res.json(nodes);
  } catch (err) {
    console.error("Workflow error:", err);
    res.status(500).json({ error: "Failed to fetch workflow nodes" });
  }
});

export default router;
