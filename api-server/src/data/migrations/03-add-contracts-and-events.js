import { DataTypes } from "sequelize";

export default {
    name: "03-add-contracts-and-events",
    async up({ context }) {

        await context.addColumn( "reservations", "contractId", { type: DataTypes.UUID, allowNull: true });
        await context.addColumn( "reservations", "contractStatus", {
            type: DataTypes.ENUM( "none", "pending", "ready", "failed" ),
            allowNull: false,
            defaultValue: "none"
        });

        await context.createTable( "events", {
            id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
            topic: { type: DataTypes.STRING, allowNull: false },
            payload: { type: DataTypes.JSON, allowNull: false },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false }
        });

    },
    async down({ context }) {

        await context.dropTable( "events" );
        await context.removeColumn( "reservations", "contractStatus" );
        await context.removeColumn( "reservations", "contractId" );

    }
};