import { Op } from "sequelize";
import Reservation from "../data/reservation.model.js";
import { fetchCar } from "../data/car.client.js";
import { calculatePrice } from "./price.js";
import HttpError from "../utilities/http-error.js";

// Stript onnodige data
function toPublicReservation( reservation ){

    return {
        id: reservation.id,
        carId: reservation.carId,
        carName: reservation.carName,
        startDate: reservation.startDate,
        endDate: reservation.endDate,
        totalPrice: Number( reservation.totalPrice )
    };

}

export async function createReservation( userId, { carId, startDate, endDate }){

    const car = await fetchCar( carId );

    // Twee periodes overlappen als de ene begint voor de andere eindigt, en omgekeerd
    const overlap = await Reservation.findOne({
        where: {
            carId,
            startDate: { [Op.lte]: endDate },
            endDate: { [Op.gte]: startDate }
        }
    });

    if( overlap ) throw new HttpError( 409, "Deze auto is al gereserveerd in die periode" );

    const reservation = await Reservation.create({
        userId,
        carId,
        carName: `${car.brand} ${car.model}`,
        startDate,
        endDate,
        totalPrice: calculatePrice( startDate, endDate, car.pricePerDay )
    });

    return toPublicReservation( reservation );

}

// Een klant ziet zijn eigen reservaties, een beheerder ziet alles
export async function getReservations( user ){

    const where = user.role === "admin" ? {} : { userId: user.id };
    const reservations = await Reservation.findAll({ where, order: [[ "startDate", "ASC" ]] });

    return reservations.map( toPublicReservation );

}

export async function deleteReservation( user, id ){

    const reservation = await Reservation.findByPk( id );

    if( !reservation ) throw new HttpError( 404, "Reservatie niet gevonden" );

    if( user.role !== "admin" && reservation.userId !== user.id ) throw new HttpError( 403, "Dit is niet jouw reservatie" );

    await reservation.destroy();

}