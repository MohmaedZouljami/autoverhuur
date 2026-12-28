import app from "./app.js";
import sequelize from "./data/database.js";
import { handleEvent } from "./business/event.service.js";
import { subscribe } from "./utilities/event-bus.js";

const PORT = 3000;

await sequelize.authenticate();
console.log( "Verbonden met de database" );

app.listen( PORT, error => {

    // Bijvoorbeeld als de poort al bezet is
    if( error ) throw error;

    console.log( `API-server draait op http://localhost:${PORT}` );

});

// Luistert naar alle events van de contractservice en de autoservice
await subscribe( [ "contract.*", "car.*" ], handleEvent );
console.log( "Luistert naar events" );