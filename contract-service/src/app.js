import path from "node:path";
import cors from "cors";
import Express from "express";
import apiKeyRoutes from "./api/api-key.routes.js";
import contractRoutes from "./api/contract.routes.js";

const app = Express();

// Laat de documentatiepagina van de API-server aanvragen doen vanuit de browser
app.use( cors({ origin: "http://localhost:3000" }) );

app.use( Express.json() );

app.get( "/openapi.yaml", (req, res) => {

    res.sendFile( path.join( import.meta.dirname, "../openapi.yaml" ) );

});

app.use( "/api-keys", apiKeyRoutes );
app.use( "/contracts", contractRoutes );

app.use( (req, res) => {

    res.status( 404 ).json({ error: "Route niet gevonden" });

});

app.use( (error, req, res, next) => {

    const status = error.status ?? 500;

    if( status === 500 ) console.error( error );

    res.status( status ).json({ error: status === 500 ? "Interne serverfout" : error.message });

});

export default app;
