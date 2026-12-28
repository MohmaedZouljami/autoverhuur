import { UniqueConstraintError } from "sequelize";
import Car from "../data/car.model.js";
import HttpError from "../utilities/http-error.js";
import { publish } from "../utilities/event-bus.js";

// Stript onnodige data en maakt van de prijs een getal
function toPublicCar( car ){

    return {
        id: car.id,
        brand: car.brand,
        model: car.model,
        licensePlate: car.licensePlate,
        pricePerDay: Number( car.pricePerDay )
    };

}

// Een probleem met Redis mag de aanvraag zelf niet doen mislukken
function sendEvent( topic, payload ){

    publish( topic, payload ).catch( error => console.error( "Event versturen mislukt:", error.message ) );

}

async function findCar( id ){

    const car = await Car.findByPk( id );

    if( !car ) throw new HttpError( 404, "Auto niet gevonden" );

    return car;

}

// Een nummerplaat mag maar één keer voorkomen
function handleDuplicate( error ){

    if( error instanceof UniqueConstraintError ) throw new HttpError( 409, "Nummerplaat bestaat al" );

    throw error;

}

export async function getCars(){

    const cars = await Car.findAll();

    return cars.map( toPublicCar );

}

export async function getCar( id ){

    return toPublicCar( await findCar( id ) );

}

export async function createCar( data ){

    const car = await Car.create( data ).catch( handleDuplicate );
    const publicCar = toPublicCar( car );

    sendEvent( "car.created", publicCar );

    return publicCar;

}

export async function updateCar( id, data ){

    const car = await findCar( id );

    await car.update( data ).catch( handleDuplicate );

    const publicCar = toPublicCar( car );

    sendEvent( "car.updated", publicCar );

    return publicCar;

}

export async function deleteCar( id ){

    const car = await findCar( id );

    await car.destroy();

    sendEvent( "car.deleted", { id: car.id });

}