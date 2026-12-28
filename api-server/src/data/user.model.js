import { DataTypes } from "sequelize";
import sequelize from "./database.js";

const User = sequelize.define( "User", {
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM( "customer", "admin" ), allowNull: false, defaultValue: "customer" }
}, { tableName: "users" });

export default User;