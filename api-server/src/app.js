import Express from "express";

const app = Express();

app.use( Express.json() );

app.get( "/api/health", (req, res) => {

    res.json({ status: "ok" });

});

// Geen enkele route hierboven paste: 404
app.use( (req, res) => {

    res.status( 404 ).json({ error: "Route niet gevonden" });

});

export default app;