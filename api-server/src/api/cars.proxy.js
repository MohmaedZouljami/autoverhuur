import { Router } from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { authenticate, requireRole } from "./auth.middleware.js";

const router = Router();

// Auto's bekijken mag iedereen, wijzigen mag enkel een beheerder
router.post( "/", authenticate, requireRole( "admin" ) );
router.put( "/:id", authenticate, requireRole( "admin" ) );
router.delete( "/:id", authenticate, requireRole( "admin" ) );

// Stuurt de aanvraag door naar de autoservice
router.use( createProxyMiddleware({
    target: `${process.env.CAR_SERVICE_URL}/cars`,
    changeOrigin: true,
    on: {
        error: (error, req, res) => {

            console.error( "Autoservice onbereikbaar:", error.code );
            res.status( 502 ).json({ error: "De autoservice is niet bereikbaar" });

        }
    }
}) );

export default router;