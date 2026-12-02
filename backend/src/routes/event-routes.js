import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getUpcomingEvents,
  updateEvent,
} from "../controllers/event-controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// app.js'te "/events" öneki verildi, buradaki yollar onun devamı.
// Express route'ları yukarıdan aşağı dener: sabit adres (/upcoming) /:id'den
// önce yazılır, yoksa "upcoming" bir id sanılır ve 404 döner.

// Okuma serbest: GET'ler Sprint 9'daki gibi token istemez
router.get("/", getEvents);
router.get("/upcoming", getUpcomingEvents); // önce
router.get("/:id", getEventById);

// Yazma korumalı: önce requireAuth (token yoksa 401), sonra controller
router.post("/", requireAuth, createEvent);
router.patch("/:id", requireAuth, updateEvent);
router.delete("/:id", requireAuth, deleteEvent);

export default router;
