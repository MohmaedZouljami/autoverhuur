import path from "node:path";
import Express from "express";
import apiKeyRoutes from "./api/api-key.routes.js";
import authRoutes from "./api/auth.routes.js";
import carsProxy from "./api/cars.proxy.js";
import docsRoutes from "./api/docs.routes.js";
import { generalLimiter } from "./api/rate-limit.middleware.js";
import reservationRoutes from "./api/reservation.routes.js";
import statsRoutes from "./api/stats.routes.js";

const app = Express();

// De front-end: gewone bestanden, zonder rate limiting
app.use( Express.static( path.join( import.meta.dirname, "../public" ) ) );

app.use( "/docs", docsRoutes );

app.use( generalLimiter );

// De proxy staat voor Express.json(), anders is de body al uitgelezen
app.use( "/api/cars", carsProxy );

app.use( Express.json() );

app.get( "/api/health", (req, res) => {

    res.json({ status: "ok" });

});

app.use( "/api/auth", authRoutes );
app.use( "/api/reservations", reservationRoutes );
app.use( "/api/stats", statsRoutes );
app.use( "/api/api-keys", apiKeyRoutes );

// Geen enkele route hierboven paste: 404
app.use( (req, res) => {

    res.status( 404 ).json({ error: "Route niet gevonden" });

});

// Alle fouten komen hier terecht
app.use( (error, req, res, next) => {

    const status = error.status ?? 500;

    if( status === 500 ) console.error( error );

    res.status( status ).json({ error: status === 500 ? "Interne serverfout" : error.message });

});

export default app;
