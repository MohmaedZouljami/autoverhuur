import { DataTypes } from "sequelize";
import sequelize from "./database.js";
import User from "./user.model.js";

const Reservation = sequelize.define( "Reservation", {
    userId: { type: DataTypes.INTEGER, allowNull: false },
    carId: { type: DataTypes.INTEGER, allowNull: false },
    carName: { type: DataTypes.STRING, allowNull: false },
    startDate: { type: DataTypes.DATEONLY, allowNull: false },
    endDate: { type: DataTypes.DATEONLY, allowNull: false },
    totalPrice: { type: DataTypes.DECIMAL( 10, 2 ), allowNull: false }
}, { tableName: "reservations" });

// Een gebruiker heeft meerdere reservaties
User.hasMany( Reservation, { foreignKey: "userId" });
Reservation.belongsTo( User, { foreignKey: "userId" });

export default Reservation;