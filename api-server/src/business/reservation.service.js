import { Op } from "sequelize";
import Reservation from "../data/reservation.model.js";
import User from "../data/user.model.js";
import { fetchCar } from "../data/car.client.js";
import { createContract, fetchContractPdf } from "../data/contract.client.js";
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
        totalPrice: Number( reservation.totalPrice ),
        contractStatus: reservation.contractStatus
    };

}

// Zoekt een reservatie en controleert of de gebruiker eraan mag
async function findReservation( user, id ){

    const reservation = await Reservation.findByPk( id );

    if( !reservation ) throw new HttpError( 404, "Reservatie niet gevonden" );

    if( user.role !== "admin" && reservation.userId !== user.id ) throw new HttpError( 403, "Dit is niet jouw reservatie" );

    return reservation;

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

    const reservation = await findReservation( user, id );

    await reservation.destroy();

}

export async function requestContract( user, id ){

    const reservation = await findReservation( user, id );

    if( [ "pending", "ready" ].includes( reservation.contractStatus ) ) throw new HttpError( 409, "Het contract is al aangevraagd" );

    const customer = await User.findByPk( reservation.userId );
    const contract = await createContract({
        reference: String( reservation.id ),
        customerName: customer.name,
        carName: reservation.carName,
        startDate: reservation.startDate,
        endDate: reservation.endDate,
        totalPrice: Number( reservation.totalPrice )
    });

    await reservation.update({ contractId: contract.id, contractStatus: contract.status });

    return toPublicReservation( reservation );

}

export async function getContractPdf( user, id ){

    const reservation = await findReservation( user, id );

    if( !reservation.contractId ) throw new HttpError( 404, "Er is nog geen contract aangevraagd" );

    const pdf = await fetchContractPdf( reservation.contractId );

    // Vangnet: als het event verloren ging, klopt de status nu toch weer
    if( reservation.contractStatus !== "ready" ) await reservation.update({ contractStatus: "ready" });

    return pdf;

}