import app from "./app.js";
import sequelize from "./data/database.js";

const PORT = 3000;

await sequelize.authenticate();
console.log( "Verbonden met de database" );

app.listen( PORT, () => console.log( `API-server draait op http://localhost:${PORT}` ) );