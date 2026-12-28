import { Umzug, SequelizeStorage } from "umzug";
import sequelize from "./database.js";
import createUsers from "./migrations/01-create-users.js";
import createReservations from "./migrations/02-create-reservations.js";
import addContractsAndEvents from "./migrations/03-add-contracts-and-events.js";

const umzug = new Umzug({
    migrations: [ createUsers, createReservations, addContractsAndEvents ],
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize }),
    logger: console
});

await umzug.up();
await sequelize.close();

console.log( "Migrations klaar" );