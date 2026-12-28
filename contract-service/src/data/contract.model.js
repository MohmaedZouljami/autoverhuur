import { DataTypes } from "sequelize";
import sequelize from "./database.js";

const Contract = sequelize.define( "Contract", {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    reference: { type: DataTypes.STRING, allowNull: false },
    customerName: { type: DataTypes.STRING, allowNull: false },
    carName: { type: DataTypes.STRING, allowNull: false },
    startDate: { type: DataTypes.DATEONLY, allowNull: false },
    endDate: { type: DataTypes.DATEONLY, allowNull: false },
    totalPrice: { type: DataTypes.DECIMAL( 10, 2 ), allowNull: false },
    status: { type: DataTypes.ENUM( "pending", "ready", "failed" ), allowNull: false, defaultValue: "pending" }
}, { tableName: "contracts" });

export default Contract;