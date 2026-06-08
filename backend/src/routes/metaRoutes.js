import express from "express";
import { randomUUID } from "crypto";
import db from "../db.js";

const router = express.Router();

const parseSettings = (rows) =>
  rows.reduce((acc, row) => {
    const key = row.setting_key || row.key;
    try {
      acc[key] = JSON.parse(row.value);
    } catch {
      acc[key] = row.value;
    }
    return acc;
  }, {});

router.get("/settings", async (req, res) => {
  try {
    const rows = await db.all("SELECT * FROM app_settings", []);
    res.json(parseSettings(rows || []));
  } catch (err) {
    console.error("Error fetching settings:", err);
    res.status(500).json({ error: "Failed to fetch settings" });
  }
});

router.put("/settings", async (req, res) => {
  try {
    const data = req.body;
    for (const [key, value] of Object.entries(data)) {
      await db.execute(
        "INSERT INTO app_settings (setting_key, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = ?",
        [key, JSON.stringify(value), JSON.stringify(value)]
      );
    }

    const rows = await db.all("SELECT * FROM app_settings", []);
    res.json(parseSettings(rows || []));
  } catch (err) {
    console.error("Error updating settings:", err);
    res.status(500).json({ error: "Failed to update settings" });
  }
});

router.get("/businesses", async (req, res) => {
  try {
    const rows = await db.all("SELECT * FROM businesses ORDER BY created_at DESC", []);
    res.json(rows || []);
  } catch (err) {
    console.error("Error fetching businesses:", err);
    res.status(500).json({ error: "Failed to fetch businesses" });
  }
});

router.get("/documents", async (req, res) => {
  try {
    const rows = await db.all("SELECT * FROM documents ORDER BY uploaded_at DESC", []);
    res.json(rows || []);
  } catch (err) {
    console.error("Error fetching documents:", err);
    res.status(500).json({ error: "Failed to fetch documents" });
  }
});

router.post("/documents", async (req, res) => {
  try {
    const { business_id, document_type, document_name, file_url } = req.body;
    if (!business_id || !document_type || !document_name || !file_url) {
      return res.status(400).json({ error: "business_id, document_type, document_name and file_url are required" });
    }

    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const newDocument = {
      id,
      business_id,
      document_type,
      document_name,
      file_url,
      file_type: "pdf",
      file_size: 0,
      status: "pending",
      expiry_date: null,
      remarks: null,
      uploaded_at: createdAt,
      updated_at: createdAt,
    };

    await db.execute(
      `INSERT INTO documents (id, business_id, document_type, document_name, file_url, file_type, file_size, status, expiry_date, remarks, uploaded_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newDocument.id,
        newDocument.business_id,
        newDocument.document_type,
        newDocument.document_name,
        newDocument.file_url,
        newDocument.file_type,
        newDocument.file_size,
        newDocument.status,
        newDocument.expiry_date,
        newDocument.remarks,
        newDocument.uploaded_at,
        newDocument.updated_at
      ]
    );

    res.status(201).json(newDocument);
  } catch (err) {
    console.error("Error creating document:", err);
    res.status(500).json({ error: "Failed to create document" });
  }
});

router.get("/users", async (req, res) => {
  try {
    const rows = await db.all("SELECT * FROM users ORDER BY created_at DESC", []);
    res.json(rows || []);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

router.get("/users/:id", async (req, res) => {
  try {
    const user = await db.get("SELECT * FROM users WHERE id = ?", [req.params.id]);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

router.post("/users", async (req, res) => {
  try {
    const { email, full_name, business_name, phone } = req.body;
    if (!email || !full_name) return res.status(400).json({ error: "email and full_name are required" });

    const id = randomUUID();
    const now = new Date().toISOString();
    const newUser = {
      id,
      email,
      password_hash: "mocked_password_hash",
      full_name,
      business_name: business_name || "",
      phone: phone || null,
      created_at: now,
      updated_at: now,
    };

    await db.execute(
      `INSERT INTO users (id, email, password_hash, full_name, business_name, phone, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, email, newUser.password_hash, full_name, newUser.business_name, newUser.phone, now, now]
    );

    res.status(201).json(newUser);
  } catch (err) {
    console.error("Error creating user:", err);
    res.status(500).json({ error: "Failed to create user" });
  }
});

router.get("/sessions", async (req, res) => {
  try {
    const rows = await db.all("SELECT * FROM sessions ORDER BY created_at DESC", []);
    res.json(rows || []);
  } catch (err) {
    console.error("Error fetching sessions:", err);
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
});

router.get("/sessions/:id", async (req, res) => {
  try {
    const session = await db.get("SELECT * FROM sessions WHERE id = ?", [req.params.id]);
    if (!session) return res.status(404).json({ error: "Session not found" });
    res.json(session);
  } catch (err) {
    console.error("Error fetching session:", err);
    res.status(500).json({ error: "Failed to fetch session" });
  }
});

router.post("/sessions", async (req, res) => {
  try {
    const { user_id, token, expires_at } = req.body;
    if (!user_id || !token) return res.status(400).json({ error: "user_id and token are required" });

    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const newSession = { id, user_id, token, created_at: createdAt, expires_at: expires_at || null };

    await db.execute(
      `INSERT INTO sessions (id, token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?, ?)`,
      [newSession.id, newSession.token, newSession.user_id, newSession.created_at, newSession.expires_at]
    );

    res.status(201).json(newSession);
  } catch (err) {
    console.error("Error creating session:", err);
    res.status(500).json({ error: "Failed to create session" });
  }
});

export default router;
