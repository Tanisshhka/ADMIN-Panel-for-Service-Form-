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

router.get("/payments", async (req, res) => {
  try {
    const { status, paymentMethod, search, page = 1, limit = 20 } = req.query;
    const conditions = [];
    const params = [];

    if (status) {
      conditions.push("status = ?");
      params.push(status);
    }

    if (paymentMethod) {
      conditions.push("payment_method = ?");
      params.push(paymentMethod);
    }

    if (search) {
      conditions.push("(LOWER(order_id) LIKE ? OR LOWER(customer) LIKE ? OR LOWER(form) LIKE ?)");
      const searchTerm = `%${search.toLowerCase()}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const countResult = await db.get(`SELECT COUNT(*) AS total FROM transactions ${where}`, params);
    const total = (countResult?.total || 0);
    const pageValue = Math.max(1, Number(page) || 1);
    const limitValue = Math.max(1, Number(limit) || 20);
    const offset = (pageValue - 1) * limitValue;
    
    const items = await db.all(
      `SELECT * FROM transactions ${where} ORDER BY date DESC LIMIT ${limitValue} OFFSET ${offset}`,
      params
    );

    res.json(buildPagination(items || [], pageValue, limitValue, total));
  } catch (err) {
    console.error("Error fetching payments:", err);
    res.status(500).json({ error: "Failed to fetch payments" });
  }
});

router.get("/payments/:id", async (req, res) => {
  try {
    const payment = await db.get("SELECT * FROM transactions WHERE id = ?", [req.params.id]);
    if (!payment) return res.status(404).json({ error: "Payment not found" });
    res.json(payment);
  } catch (err) {
    console.error("Error fetching payment:", err);
    res.status(500).json({ error: "Failed to fetch payment" });
  }
});

export default router;
