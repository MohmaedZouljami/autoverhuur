import { DataTypes } from "sequelize";

export default {
    name: "01-create-contracts",
    async up({ context }) {

        await context.createTable( "contracts", {
            id: { type: DataTypes.UUID, primaryKey: true },
            reference: { type: DataTypes.STRING, allowNull: false },
            customerName: { type: DataTypes.STRING, allowNull: false },
            carName: { type: DataTypes.STRING, allowNull: false },
            startDate: { type: DataTypes.DATEONLY, allowNull: false },
            endDate: { type: DataTypes.DATEONLY, allowNull: false },
            totalPrice: { type: DataTypes.DECIMAL( 10, 2 ), allowNull: false },
            status: { type: DataTypes.ENUM( "pending", "ready", "failed" ), allowNull: false, defaultValue: "pending" },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false }
        });

    },
    async down({ context }) {

        await context.dropTable( "contracts" );

    }
};