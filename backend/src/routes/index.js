import express from "express";
import auditRoutes from "./auditRoutes.js";
import dashboardRoutes from "./dashboardRoutes.js";
import formRoutes from "./formRoutes.js";
import notificationRoutes from "./notificationRoutes.js";
import paymentRoutes from "./paymentRoutes.js";
import submissionRoutes from "./submissionRoutes.js";
import vendorRoutes from "./vendorRoutes.js";
import metaRoutes from "./metaRoutes.js";

const router = express.Router();
router.use(auditRoutes);
router.use(dashboardRoutes);
router.use(formRoutes);
router.use(notificationRoutes);
router.use(paymentRoutes);
router.use(submissionRoutes);
router.use(vendorRoutes);
router.use(metaRoutes);

export default router;
