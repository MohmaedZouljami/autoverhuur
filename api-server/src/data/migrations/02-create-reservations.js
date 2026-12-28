import { DataTypes } from "sequelize";

export default {
    name: "02-create-reservations",
    async up({ context }) {

        await context.createTable( "reservations", {
            id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
            userId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: { model: "users", key: "id" }
            },
            carId: { type: DataTypes.INTEGER, allowNull: false },
            carName: { type: DataTypes.STRING, allowNull: false },
            startDate: { type: DataTypes.DATEONLY, allowNull: false },
            endDate: { type: DataTypes.DATEONLY, allowNull: false },
            totalPrice: { type: DataTypes.DECIMAL( 10, 2 ), allowNull: false },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false }
        });

    },
    async down({ context }) {

        await context.dropTable( "reservations" );

    }
};