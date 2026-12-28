import HttpError from "../utilities/http-error.js";

// Vraagt één auto op bij de autoservice
export async function fetchCar( id ){

    let response;

    try {

        response = await fetch( `${process.env.CAR_SERVICE_URL}/cars/${id}`, { signal: AbortSignal.timeout( 5000 ) });

    } catch {

        throw new HttpError( 502, "De autoservice is niet bereikbaar" );

    }

    if( response.status === 404 ) throw new HttpError( 404, "Auto niet gevonden" );
    if( !response.ok ) throw new HttpError( 502, "De autoservice gaf een fout" );

    return response.json();

}