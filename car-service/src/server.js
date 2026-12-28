import app from "./app.js";
import sequelize from "./data/database.js";

const PORT = 3001;

await sequelize.authenticate();
console.log( "Autoservice verbonden met de database" );

// Enkel bereikbaar vanaf deze computer: bezoekers gaan via de gateway
app.listen( PORT, "127.0.0.1", error => {

    if( error ) throw error;

    console.log( `Autoservice draait op http://localhost:${PORT}` );

});