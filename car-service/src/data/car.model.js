import { DataTypes } from "sequelize";
import sequelize from "./database.js";

const Car = sequelize.define( "Car", {
    brand: { type: DataTypes.STRING, allowNull: false },
    model: { type: DataTypes.STRING, allowNull: false },
    licensePlate: { type: DataTypes.STRING, allowNull: false, unique: true },
    pricePerDay: { type: DataTypes.DECIMAL( 10, 2 ), allowNull: false }
}, { tableName: "cars" });

export default Car;