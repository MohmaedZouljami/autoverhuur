import app from "./app.js";
import sequelize from "./data/database.js";

const PORT = 3001;

// Enkel bereikbaar vanaf deze computer: bezoekers gaan via de gateway.
// In Docker is dat 0.0.0.0, daar schermt het netwerk van Docker de service af
const HOST = process.env.HOST ?? "127.0.0.1";

await sequelize.authenticate();
console.log( "Autoservice verbonden met de database" );

app.listen( PORT, HOST, error => {

    if( error ) throw error;

    console.log( `Autoservice draait op http://localhost:${PORT}` );

});
