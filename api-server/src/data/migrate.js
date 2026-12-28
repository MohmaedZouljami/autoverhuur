import { Umzug, SequelizeStorage } from "umzug";
import sequelize from "./database.js";
import createUsers from "./migrations/01-create-users.js";
import createReservations from "./migrations/02-create-reservations.js";

const umzug = new Umzug({
    migrations: [ createUsers, createReservations ],
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize }),
    logger: console
});

await umzug.up();
await sequelize.close();

console.log( "Migrations klaar" );