import Express from "express";
import contractRoutes from "./api/contract.routes.js";

const app = Express();

app.use( Express.json() );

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