import path from "node:path";
import Express from "express";
import carRoutes from "./api/car.routes.js";

const app = Express();

app.use( Express.json() );

app.get( "/openapi.yaml", (req, res) => {

    res.sendFile( path.join( import.meta.dirname, "../openapi.yaml" ) );

});

app.use( "/cars", carRoutes );

app.use( (req, res) => {

    res.status( 404 ).json({ error: "Route niet gevonden" });

});

app.use( (error, req, res, next) => {

    const status = error.status ?? 500;

    if( status === 500 ) console.error( error );

    res.status( status ).json({ error: status === 500 ? "Interne serverfout" : error.message });

});

export default app;
