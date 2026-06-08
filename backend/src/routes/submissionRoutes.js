import express from "express";
import db from "../db.js";

const router = express.Router();

const buildPagination = (items, page = 1, limit = 20, total = items.length) => ({
  items,
  page: Number(page),
  limit: Number(limit),
  total,
  totalPages: Math.ceil(total / limit),
});

router.get("/submissions", async (req, res) => {
  try {
    const { status, paymentStatus, search, page = 1, limit = 20 } = req.query;
    const conditions = [];
    const params = [];

    if (status) {
      conditions.push("workflow_status = ?");
      params.push(status);
    }

    if (paymentStatus) {
      conditions.push("payment_status = ?");
      params.push(paymentStatus);
    }

    if (search) {
      conditions.push("(LOWER(customer_name) LIKE ? OR LOWER(form_name) LIKE ? OR LOWER(id) LIKE ?)");
      const searchTerm = `%${search.toLowerCase()}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const countResult = await db.get(`SELECT COUNT(*) AS total FROM submissions ${where}`, params);
    const total = (countResult?.total || 0);
    const pageValue = Math.max(1, Number(page) || 1);
    const limitValue = Math.max(1, Number(limit) || 20);
    const offset = (pageValue - 1) * limitValue;
    
    const items = await db.all(
      `SELECT * FROM submissions ${where} ORDER BY submission_date DESC LIMIT ${limitValue} OFFSET ${offset}`,
      params
    );

    res.json(buildPagination(items || [], pageValue, limitValue, total));
  } catch (err) {
    console.error("Error fetching submissions:", err);
    res.status(500).json({ error: "Failed to fetch submissions" });
  }
});

router.get("/submissions/:id", async (req, res) => {
  try {
    const submission = await db.get("SELECT * FROM submissions WHERE id = ?", [req.params.id]);
    if (!submission) return res.status(404).json({ error: "Submission not found" });
    res.json(submission);
  } catch (err) {
    console.error("Error fetching submission:", err);
    res.status(500).json({ error: "Failed to fetch submission" });
  }
});

router.post("/submissions", async (req, res) => {
  try {
    const { customerName, phone, formName, paymentStatus, workflowStatus, currentVendor, amount } = req.body;
    if (!customerName || !formName) return res.status(400).json({ error: "customerName and formName are required" });

    const id = `SUB-${Date.now()}`;
    const submissionDate = new Date().toISOString().split("T")[0];
    const newSubmission = {
      id,
      customer_name: customerName,
      phone: phone || "",
      form_name: formName,
      submission_date: submissionDate,
      payment_status: paymentStatus || "pending",
      workflow_status: workflowStatus || "pending",
      current_vendor: currentVendor || "System",
      amount: amount || 0,
    };

    await db.execute(
      `INSERT INTO submissions (id, customer_name, phone, form_name, submission_date, payment_status, workflow_status, current_vendor, amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newSubmission.id,
        newSubmission.customer_name,
        newSubmission.phone,
        newSubmission.form_name,
        newSubmission.submission_date,
        newSubmission.payment_status,
        newSubmission.workflow_status,
        newSubmission.current_vendor,
        newSubmission.amount
      ]
    );

    res.status(201).json(newSubmission);
  } catch (err) {
    console.error("Error creating submission:", err);
    res.status(500).json({ error: "Failed to create submission" });
  }
});

export default router;
