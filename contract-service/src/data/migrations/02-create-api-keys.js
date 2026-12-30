import { DataTypes } from "sequelize";

export default {
    name: "02-create-api-keys",
    async up({ context }) {

        await context.createTable( "api_keys", {
            id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
            name: { type: DataTypes.STRING, allowNull: false },
            prefix: { type: DataTypes.STRING, allowNull: false },
            keyHash: { type: DataTypes.STRING, allowNull: false, unique: true },
            lastUsedAt: { type: DataTypes.DATE, allowNull: true },
            revokedAt: { type: DataTypes.DATE, allowNull: true },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false }
        });

    },
    async down({ context }) {

        await context.dropTable( "api_keys" );

    }
};
