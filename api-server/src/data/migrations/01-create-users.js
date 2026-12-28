import { DataTypes } from "sequelize";

export default {
    name: "01-create-users",
    async up({ context }) {

        await context.createTable( "users", {
            id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
            name: { type: DataTypes.STRING, allowNull: false },
            email: { type: DataTypes.STRING, allowNull: false, unique: true },
            passwordHash: { type: DataTypes.STRING, allowNull: false },
            role: { type: DataTypes.ENUM( "customer", "admin" ), allowNull: false, defaultValue: "customer" },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false }
        });

    },
    async down({ context }) {

        await context.dropTable( "users" );

    }
};