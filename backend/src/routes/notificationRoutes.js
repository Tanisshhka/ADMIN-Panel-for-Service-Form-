import express from "express";
import db from "../db.js";

const router = express.Router();

const parseNotification = (row) => ({
  ...row,
  read: row.is_read === 1,
  eventType: row.event_type || (row.meta ? JSON.parse(row.meta).eventType : undefined),
  time: row.time || (row.meta ? JSON.parse(row.meta).time : undefined),
});

router.get("/notifications", async (req, res) => {
  try {
    const { type, unread } = req.query;
    const conditions = [];
    const params = [];

    if (type && type !== "all") {
      conditions.push("type = ?");
      params.push(type);
    }

    if (unread === "true") {
      conditions.push("is_read = 0");
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = await db.all(`SELECT * FROM notifications ${where} ORDER BY created_at DESC`, params);
    res.json((rows || []).map(parseNotification));
  } catch (err) {
    console.error("Error fetching notifications:", err);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

router.get("/notifications/:id", async (req, res) => {
  try {
    const row = await db.get("SELECT * FROM notifications WHERE id = ?", [req.params.id]);
    if (!row) return res.status(404).json({ error: "Notification not found" });
    res.json(parseNotification(row));
  } catch (err) {
    console.error("Error fetching notification:", err);
    res.status(500).json({ error: "Failed to fetch notification" });
  }
});

router.post("/notifications", async (req, res) => {
  try {
    const { type, eventType, title, message } = req.body;
    if (!type || !eventType || !title || !message)
      return res.status(400).json({ error: "type, eventType, title and message are required" });

    const id = `n${Date.now()}`;
    const createdAt = new Date().toISOString();
    const notification = {
      id,
      user_id: null,
      type,
      event_type: eventType,
      title,
      message,
      time: "just now",
      is_read: 0,
      meta: JSON.stringify({ eventType, time: "just now" }),
      created_at: createdAt,
      updated_at: createdAt,
    };

    await db.execute(
      `INSERT INTO notifications (id, user_id, type, event_type, title, message, time, is_read, meta, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        notification.id,
        notification.user_id,
        notification.type,
        notification.event_type,
        notification.title,
        notification.message,
        notification.time,
        notification.is_read,
        notification.meta,
        notification.created_at,
        notification.updated_at
      ]
    );

    res.status(201).json(parseNotification(notification));
  } catch (err) {
    console.error("Error creating notification:", err);
    res.status(500).json({ error: "Failed to create notification" });
  }
});

router.put("/notifications/:id", async (req, res) => {
  try {
    const existing = await db.get("SELECT * FROM notifications WHERE id = ?", [req.params.id]);
    if (!existing) return res.status(404).json({ error: "Notification not found" });

    const updated = {
      ...existing,
      ...req.body,
      is_read: req.body.read !== undefined ? (req.body.read ? 1 : 0) : existing.is_read,
      event_type: req.body.eventType ?? existing.event_type,
      time: req.body.time ?? existing.time,
      meta: existing.meta,
      updated_at: new Date().toISOString(),
    };

    await db.execute(
      `UPDATE notifications SET type = ?, event_type = ?, title = ?, message = ?, time = ?, is_read = ?, meta = ?, updated_at = ? WHERE id = ?`,
      [
        updated.type,
        updated.event_type,
        updated.title,
        updated.message,
        updated.time,
        updated.is_read,
        updated.meta,
        updated.updated_at,
        req.params.id
      ]
    );

    res.json(parseNotification(updated));
  } catch (err) {
    console.error("Error updating notification:", err);
    res.status(500).json({ error: "Failed to update notification" });
  }
});

router.delete("/notifications/:id", async (req, res) => {
  try {
    const result = await db.execute("DELETE FROM notifications WHERE id = ?", [req.params.id]);
    if (!result || result.affectedRows === 0) return res.status(404).json({ error: "Notification not found" });
    res.status(204).end();
  } catch (err) {
    console.error("Error deleting notification:", err);
    res.status(500).json({ error: "Failed to delete notification" });
  }
});

export default router;
