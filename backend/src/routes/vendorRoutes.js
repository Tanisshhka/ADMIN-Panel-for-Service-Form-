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

router.get("/vendors", async (req, res) => {
  try {
    const { status, department, approvalRate, search, page = 1, limit = 20 } = req.query;
    const conditions = [];
    const params = [];

    if (status && status !== "all") {
      conditions.push("status = ?");
      params.push(status);
    }

    if (department && department !== "all") {
      conditions.push("department = ?");
      params.push(department);
    }

    if (approvalRate === "high") {
      conditions.push("approval_rate >= 90");
    } else if (approvalRate === "medium") {
      conditions.push("approval_rate >= 75 AND approval_rate < 90");
    } else if (approvalRate === "low") {
      conditions.push("approval_rate < 75");
    }

    if (search) {
      conditions.push(
        "(LOWER(name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(designation) LIKE ? OR LOWER(department) LIKE ?)"
      );
      const searchTerm = `%${search.toLowerCase()}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const countResult = await db.get(`SELECT COUNT(*) AS total FROM vendors ${where}`, params);
    const total = (countResult?.total || 0);
    const pageValue = Math.max(1, Number(page) || 1);
    const limitValue = Math.max(1, Number(limit) || 20);
    const offset = (pageValue - 1) * limitValue;
    
    const items = await db.all(
      `SELECT * FROM vendors ${where} ORDER BY name ASC LIMIT ${limitValue} OFFSET ${offset}`,
      params
    );

    res.json(buildPagination(items || [], pageValue, limitValue, total));
  } catch (err) {
    console.error("Error fetching vendors:", err);
    res.status(500).json({ error: "Failed to fetch vendors" });
  }
});

router.get("/vendors/:id", async (req, res) => {
  try {
    const vendor = await db.get("SELECT * FROM vendors WHERE id = ?", [req.params.id]);
    if (!vendor) return res.status(404).json({ error: "Vendor not found" });
    res.json(vendor);
  } catch (err) {
    console.error("Error fetching vendor:", err);
    res.status(500).json({ error: "Failed to fetch vendor" });
  }
});

router.post("/vendors", async (req, res) => {
  try {
    const { name, email, designation, department, status } = req.body;
    if (!name || !email) return res.status(400).json({ error: "name and email are required" });

    const id = `VEN-${Date.now()}`;
    const photo = name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const newVendor = {
      id,
      name,
      email,
      designation: designation || "",
      photo,
      active_tasks: 0,
      approval_rate: 0,
      avg_response_time: "0 hrs",
      status: status || "active",
      department: department || "General",
    };

    await db.execute(
      `INSERT INTO vendors (id, name, email, designation, photo, active_tasks, approval_rate, avg_response_time, status, department) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newVendor.id,
        newVendor.name,
        newVendor.email,
        newVendor.designation,
        newVendor.photo,
        newVendor.active_tasks,
        newVendor.approval_rate,
        newVendor.avg_response_time,
        newVendor.status,
        newVendor.department
      ]
    );

    res.status(201).json(newVendor);
  } catch (err) {
    console.error("Error creating vendor:", err);
    res.status(500).json({ error: "Failed to create vendor" });
  }
});

router.put("/vendors/:id", async (req, res) => {
  try {
    const existing = await db.get("SELECT * FROM vendors WHERE id = ?", [req.params.id]);
    if (!existing) return res.status(404).json({ error: "Vendor not found" });

    const updates = {
      ...existing,
      ...req.body,
    };

    await db.execute(
      `UPDATE vendors SET name = ?, email = ?, designation = ?, photo = ?, active_tasks = ?, approval_rate = ?, avg_response_time = ?, status = ?, department = ? WHERE id = ?`,
      [
        updates.name,
        updates.email,
        updates.designation,
        updates.photo,
        updates.active_tasks,
        updates.approval_rate,
        updates.avg_response_time,
        updates.status,
        updates.department,
        req.params.id
      ]
    );

    res.json(updates);
  } catch (err) {
    console.error("Error updating vendor:", err);
    res.status(500).json({ error: "Failed to update vendor" });
  }
});

router.delete("/vendors/:id", async (req, res) => {
  try {
    const result = await db.execute("DELETE FROM vendors WHERE id = ?", [req.params.id]);
    if (!result || result.affectedRows === 0) return res.status(404).json({ error: "Vendor not found" });
    res.status(204).end();
  } catch (err) {
    console.error("Error deleting vendor:", err);
    res.status(500).json({ error: "Failed to delete vendor" });
  }
});

export default router;
