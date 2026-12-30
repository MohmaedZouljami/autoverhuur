import { Umzug, SequelizeStorage } from "umzug";
import sequelize from "./database.js";
import createContracts from "./migrations/01-create-contracts.js";
import createApiKeys from "./migrations/02-create-api-keys.js";

const umzug = new Umzug({
    migrations: [ createContracts, createApiKeys ],
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize }),
    logger: console
});

await umzug.up();
await sequelize.close();

console.log( "Migrations klaar" );
