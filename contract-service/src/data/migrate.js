import { Umzug, SequelizeStorage } from "umzug";
import sequelize from "./database.js";
import createContracts from "./migrations/01-create-contracts.js";

const umzug = new Umzug({
    migrations: [ createContracts ],
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize }),
    logger: console
});

await umzug.up();
await sequelize.close();

console.log( "Migrations klaar" );