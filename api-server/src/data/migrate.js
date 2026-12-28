import { Umzug, SequelizeStorage } from "umzug";
import sequelize from "./database.js";
import createUsers from "./migrations/01-create-users.js";

const umzug = new Umzug({
    migrations: [ createUsers ],
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize }),
    logger: console
});

await umzug.up();
await sequelize.close();

console.log( "Migrations klaar" );