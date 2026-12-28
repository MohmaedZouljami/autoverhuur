import { DataTypes } from "sequelize";
import sequelize from "./database.js";

const Event = sequelize.define( "Event", {
    topic: { type: DataTypes.STRING, allowNull: false },
    payload: { type: DataTypes.JSON, allowNull: false }
}, { tableName: "events" });

export default Event;