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

const parseForm = (row) => ({
  ...row,
  fields: row.fields ? JSON.parse(row.fields) : [],
});

const parseGroup = async (row) => {
  const formIds = row.form_ids ? JSON.parse(row.form_ids) : [];
  const forms = formIds.length
    ? await db.all(`SELECT id, name, status FROM forms WHERE id IN (${formIds.map(() => "?").join(",")})`, formIds)
    : [];
  return {
    ...row,
    forms,
  };
};

router.get("/forms", async (req, res) => {
  try {
    const { status, category, search, page = 1, limit = 20 } = req.query;
    const conditions = [];
    const params = [];

    if (status && status !== "all") {
      conditions.push("status = ?");
      params.push(status);
    }

    if (category && category !== "all") {
      conditions.push("category = ?");
      params.push(category);
    }

    if (search) {
      conditions.push("(LOWER(name) LIKE ? OR LOWER(description) LIKE ?)");
      const searchTerm = `%${search.toLowerCase()}%`;
      params.push(searchTerm, searchTerm);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const countResult = await db.get(`SELECT COUNT(*) AS total FROM forms ${where}`, params);
    const total = (countResult?.total || 0);
    const pageValue = Math.max(1, Number(page) || 1);
    const limitValue = Math.max(1, Number(limit) || 20);
    const offset = (pageValue - 1) * limitValue;
    
    const items = await db.all(
      `SELECT * FROM forms ${where} ORDER BY created_at DESC LIMIT ${limitValue} OFFSET ${offset}`,
      params
    );

    const parsedItems = (items || []).map(parseForm);
    res.json(buildPagination(parsedItems, pageValue, limitValue, total));
  } catch (err) {
    console.error("Error fetching forms:", err);
    res.status(500).json({ error: "Failed to fetch forms" });
  }
});

router.get("/forms/:id", async (req, res) => {
  try {
    const form = await db.get("SELECT * FROM forms WHERE id = ?", [req.params.id]);
    if (!form) return res.status(404).json({ error: "Form not found" });
    res.json(parseForm(form));
  } catch (err) {
    console.error("Error fetching form:", err);
    res.status(500).json({ error: "Failed to fetch form" });
  }
});

router.post("/forms", async (req, res) => {
  try {
    const { name, description, category, fields } = req.body;
    if (!name || !category) return res.status(400).json({ error: "name and category are required" });

    const id = `f${Date.now()}`;
    const createdAt = new Date().toISOString().split("T")[0];
    const newForm = {
      id,
      name,
      description: description || "",
      category,
      fields: Array.isArray(fields) ? fields : [],
      submissions: 0,
      status: "draft",
      createdAt,
      updatedAt: createdAt,
    };

    await db.execute(
      `INSERT INTO forms (id, name, description, category, fields, submissions, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, newForm.description, category, JSON.stringify(newForm.fields), 0, "draft", createdAt, createdAt]
    );

    res.status(201).json(newForm);
  } catch (err) {
    console.error("Error creating form:", err);
    res.status(500).json({ error: "Failed to create form" });
  }
});

router.put("/forms/:id", async (req, res) => {
  try {
    const existing = await db.get("SELECT * FROM forms WHERE id = ?", [req.params.id]);
    if (!existing) return res.status(404).json({ error: "Form not found" });

    const updatedAt = new Date().toISOString();
    const updates = {
      ...existing,
      ...req.body,
      fields: req.body.fields ? JSON.stringify(req.body.fields) : existing.fields,
      updated_at: updatedAt,
    };

    await db.execute(
      `UPDATE forms SET name = ?, description = ?, category = ?, fields = ?, submissions = ?, status = ?, created_at = ?, updated_at = ? WHERE id = ?`,
      [
        updates.name,
        updates.description,
        updates.category,
        updates.fields,
        updates.submissions,
        updates.status,
        updates.created_at,
        updates.updated_at,
        req.params.id
      ]
    );

    res.json(parseForm({ ...updates, id: req.params.id }));
  } catch (err) {
    console.error("Error updating form:", err);
    res.status(500).json({ error: "Failed to update form" });
  }
});

router.delete("/forms/:id", async (req, res) => {
  try {
    const result = await db.execute("DELETE FROM forms WHERE id = ?", [req.params.id]);
    if (!result || result.affectedRows === 0) return res.status(404).json({ error: "Form not found" });
    res.status(204).end();
  } catch (err) {
    console.error("Error deleting form:", err);
    res.status(500).json({ error: "Failed to delete form" });
  }
});

router.get("/form-groups", async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const conditions = [];
    const params = [];

    if (search) {
      conditions.push("(LOWER(name) LIKE ? OR LOWER(description) LIKE ?)");
      const searchTerm = `%${search.toLowerCase()}%`;
      params.push(searchTerm, searchTerm);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const countResult = await db.get(`SELECT COUNT(*) AS total FROM form_groups ${where}`, params);
    const total = (countResult?.total || 0);
    const pageValue = Math.max(1, Number(page) || 1);
    const limitValue = Math.max(1, Number(limit) || 20);
    const offset = (pageValue - 1) * limitValue;
    
    const groupRows = await db.all(
      `SELECT * FROM form_groups ${where} ORDER BY name ASC LIMIT ${limitValue} OFFSET ${offset}`,
      params
    );

    const groups = await Promise.all((groupRows || []).map(parseGroup));
    res.json(buildPagination(groups, pageValue, limitValue, total));
  } catch (err) {
    console.error("Error fetching form groups:", err);
    res.status(500).json({ error: "Failed to fetch form groups" });
  }
});

router.get("/form-groups/:id", async (req, res) => {
  try {
    const row = await db.get("SELECT * FROM form_groups WHERE id = ?", [req.params.id]);
    if (!row) return res.status(404).json({ error: "Form group not found" });
    const parsed = await parseGroup(row);
    res.json(parsed);
  } catch (err) {
    console.error("Error fetching form group:", err);
    res.status(500).json({ error: "Failed to fetch form group" });
  }
});

router.post("/form-groups", async (req, res) => {
  try {
    const { name, description, formIds = [] } = req.body;
    if (!name) return res.status(400).json({ error: "name is required" });

    const id = `g${Date.now()}`;
    await db.execute(
      `INSERT INTO form_groups (id, name, description, form_ids) VALUES (?, ?, ?, ?)`,
      [id, name, description || "", JSON.stringify(Array.isArray(formIds) ? formIds : [])]
    );

    const group = await db.get("SELECT * FROM form_groups WHERE id = ?", [id]);
    const parsed = await parseGroup(group);
    res.status(201).json(parsed);
  } catch (err) {
    console.error("Error creating form group:", err);
    res.status(500).json({ error: "Failed to create form group" });
  }
});

router.put("/form-groups/:id", async (req, res) => {
  try {
    const row = await db.get("SELECT * FROM form_groups WHERE id = ?", [req.params.id]);
    if (!row) return res.status(404).json({ error: "Form group not found" });

    const { name, description, formIds } = req.body;
    const updates = {
      name: name ?? row.name,
      description: description ?? row.description,
      form_ids: Array.isArray(formIds) ? JSON.stringify(formIds) : row.form_ids,
    };

    await db.execute(
      `UPDATE form_groups SET name = ?, description = ?, form_ids = ? WHERE id = ?`,
      [updates.name, updates.description, updates.form_ids, req.params.id]
    );

    const updated = await db.get("SELECT * FROM form_groups WHERE id = ?", [req.params.id]);
    const parsed = await parseGroup(updated);
    res.json(parsed);
  } catch (err) {
    console.error("Error updating form group:", err);
    res.status(500).json({ error: "Failed to update form group" });
  }
});

router.delete("/form-groups/:id", async (req, res) => {
  try {
    const result = await db.execute("DELETE FROM form_groups WHERE id = ?", [req.params.id]);
    if (!result || result.affectedRows === 0) return res.status(404).json({ error: "Form group not found" });
    res.status(204).end();
  } catch (err) {
    console.error("Error deleting form group:", err);
    res.status(500).json({ error: "Failed to delete form group" });
  }
});

router.get("/templates", async (req, res) => {
  try {
    const { type, search, page = 1, limit = 20 } = req.query;
    const conditions = [];
    const params = [];

    if (type && type !== "all") {
      conditions.push("type = ?");
      params.push(type);
    }

    if (search) {
      conditions.push("(LOWER(name) LIKE ? OR LOWER(description) LIKE ?)");
      const searchTerm = `%${search.toLowerCase()}%`;
      params.push(searchTerm, searchTerm);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const countResult = await db.get(`SELECT COUNT(*) AS total FROM templates ${where}`, params);
    const total = (countResult?.total || 0);
    const pageValue = Math.max(1, Number(page) || 1);
    const limitValue = Math.max(1, Number(limit) || 20);
    const offset = (pageValue - 1) * limitValue;
    
    const items = await db.all(
      `SELECT * FROM templates ${where} ORDER BY name ASC LIMIT ${limitValue} OFFSET ${offset}`,
      params
    );

    res.json(buildPagination(items || [], pageValue, limitValue, total));
  } catch (err) {
    console.error("Error fetching templates:", err);
    res.status(500).json({ error: "Failed to fetch templates" });
  }
});

router.get("/templates/:id", async (req, res) => {
  try {
    const template = await db.get("SELECT * FROM templates WHERE id = ?", [req.params.id]);
    if (!template) return res.status(404).json({ error: "Template not found" });
    res.json(template);
  } catch (err) {
    console.error("Error fetching template:", err);
    res.status(500).json({ error: "Failed to fetch template" });
  }
});

router.post("/templates", async (req, res) => {
  try {
    const { name, type, description, gradient } = req.body;
    if (!name || !type) return res.status(400).json({ error: "name and type are required" });

    const id = `t${Date.now()}`;
    const lastModified = new Date().toISOString().split("T")[0];

    await db.execute(
      `INSERT INTO templates (id, name, type, description, usage_count, last_modified, gradient) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, name, type, description || "", 0, lastModified, gradient || "from-indigo-500 to-purple-600"]
    );

    const created = await db.get("SELECT * FROM templates WHERE id = ?", [id]);
    res.status(201).json(created);
  } catch (err) {
    console.error("Error creating template:", err);
    res.status(500).json({ error: "Failed to create template" });
  }
});

router.put("/templates/:id", async (req, res) => {
  try {
    const existing = await db.get("SELECT * FROM templates WHERE id = ?", [req.params.id]);
    if (!existing) return res.status(404).json({ error: "Template not found" });

    const updated = {
      ...existing,
      ...req.body,
      last_modified: new Date().toISOString().split("T")[0],
    };

    await db.execute(
      `UPDATE templates SET name = ?, type = ?, description = ?, usage_count = ?, last_modified = ?, gradient = ? WHERE id = ?`,
      [
        updated.name,
        updated.type,
        updated.description,
        updated.usage_count,
        updated.last_modified,
        updated.gradient,
        req.params.id
      ]
    );

    res.json(updated);
  } catch (err) {
    console.error("Error updating template:", err);
    res.status(500).json({ error: "Failed to update template" });
  }
});

router.delete("/templates/:id", async (req, res) => {
  try {
    const result = await db.execute("DELETE FROM templates WHERE id = ?", [req.params.id]);
    if (!result || result.affectedRows === 0) return res.status(404).json({ error: "Template not found" });
    res.status(204).end();
  } catch (err) {
    console.error("Error deleting template:", err);
    res.status(500).json({ error: "Failed to delete template" });
  }
});

export default router;
