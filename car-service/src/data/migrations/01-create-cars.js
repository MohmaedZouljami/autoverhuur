import { DataTypes } from "sequelize";

export default {
    name: "01-create-cars",
    async up({ context }) {

        await context.createTable( "cars", {
            id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
            brand: { type: DataTypes.STRING, allowNull: false },
            model: { type: DataTypes.STRING, allowNull: false },
            licensePlate: { type: DataTypes.STRING, allowNull: false, unique: true },
            pricePerDay: { type: DataTypes.DECIMAL( 10, 2 ), allowNull: false },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false }
        });

    },
    async down({ context }) {

        await context.dropTable( "cars" );

    }
};