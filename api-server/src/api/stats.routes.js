import { Router } from "express";
import * as EventService from "../business/event.service.js";
import { authenticate, requireRole } from "./auth.middleware.js";

const router = Router();

router.get( "/", authenticate, requireRole( "admin" ), async (req, res) => {

    res.json( await EventService.getStats() );

});

export default router;