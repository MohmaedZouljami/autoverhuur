import app from "./app.js";
import sequelize from "./data/database.js";

const PORT = 3002;

await sequelize.authenticate();
console.log( "Contractservice verbonden met de database" );

app.listen( PORT, error => {

    if( error ) throw error;

    console.log( `Contractservice draait op http://localhost:${PORT}` );

});