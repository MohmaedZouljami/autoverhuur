import HttpError from "../utilities/http-error.js";

async function callContractService( path, options = {} ){

    let response;

    try {

        response = await fetch( `${process.env.CONTRACT_SERVICE_URL}${path}`, {
            ...options,
            headers: { "Content-Type": "application/json", "X-API-Key": process.env.CONTRACT_API_KEY },
            signal: AbortSignal.timeout( 5000 )
        });

    } catch {

        throw new HttpError( 502, "De contractservice is niet bereikbaar" );

    }

    if( response.status === 409 ) throw new HttpError( 409, "Het contract is nog niet klaar" );
    if( !response.ok ) throw new HttpError( 502, "De contractservice gaf een fout" );

    return response;

}

export async function createContract( data ){

    const response = await callContractService( "/contracts", { method: "POST", body: JSON.stringify( data ) });

    return response.json();

}

export async function fetchContractPdf( id ){

    const response = await callContractService( `/contracts/${id}/pdf` );

    return Buffer.from( await response.arrayBuffer() );

}