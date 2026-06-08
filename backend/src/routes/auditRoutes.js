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

router.get("/audit-logs", async (req, res) => {
  try {
    const { module, user, action, search, page = 1, limit = 20 } = req.query;
    const conditions = [];
    const params = [];

    if (module) {
      conditions.push("LOWER(module) LIKE ?");
      params.push(`%${module.toLowerCase()}%`);
    }

    if (user) {
      conditions.push("LOWER(user) LIKE ?");
      params.push(`%${user.toLowerCase()}%`);
    }

    if (action) {
      conditions.push("LOWER(action) LIKE ?");
      params.push(`%${action.toLowerCase()}%`);
    }

    if (search) {
      conditions.push(
        "(LOWER(details) LIKE ? OR LOWER(module) LIKE ? OR LOWER(user) LIKE ? OR LOWER(action) LIKE ?)"
      );
      const searchTerm = `%${search.toLowerCase()}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const countResult = await db.get(`SELECT COUNT(*) AS total FROM audit_logs ${where}`, params);
    const total = (countResult?.total || 0);
    const pageValue = Math.max(1, Number(page) || 1);
    const limitValue = Math.max(1, Number(limit) || 20);
    const offset = (pageValue - 1) * limitValue;
    
    const items = await db.all(
      `SELECT * FROM audit_logs ${where} ORDER BY timestamp DESC LIMIT ${limitValue} OFFSET ${offset}`,
      params
    );

    res.json(buildPagination(items || [], pageValue, limitValue, total));
  } catch (err) {
    console.error("Error fetching audit logs:", err);
    res.status(500).json({ error: "Failed to fetch audit logs" });
  }
});

export default router;
