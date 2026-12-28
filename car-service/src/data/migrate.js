import { Umzug, SequelizeStorage } from "umzug";
import sequelize from "./database.js";
import createCars from "./migrations/01-create-cars.js";

const umzug = new Umzug({
    migrations: [ createCars ],
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize }),
    logger: console
});

await umzug.up();
await sequelize.close();

console.log( "Migrations klaar" );