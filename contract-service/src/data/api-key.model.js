import { DataTypes } from "sequelize";
import sequelize from "./database.js";

const ApiKey = sequelize.define( "ApiKey", {
    name: { type: DataTypes.STRING, allowNull: false },
    prefix: { type: DataTypes.STRING, allowNull: false },
    keyHash: { type: DataTypes.STRING, allowNull: false, unique: true },
    lastUsedAt: { type: DataTypes.DATE, allowNull: true },
    revokedAt: { type: DataTypes.DATE, allowNull: true }
}, { tableName: "api_keys" });

export default ApiKey;
