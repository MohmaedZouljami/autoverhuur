import { Sequelize } from "sequelize";

const sequelize = new Sequelize({
    dialect: "mysql",
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: "autoverhuur_contracts",
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    // Veilig zolang de database op dezelfde computer draait
    dialectOptions: { allowPublicKeyRetrieval: true },
    logging: false
});

export default sequelize;