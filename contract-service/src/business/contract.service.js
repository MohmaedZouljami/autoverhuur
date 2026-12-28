import Contract from "../data/contract.model.js";
import HttpError from "../utilities/http-error.js";
import { publish } from "../utilities/event-bus.js";
import { createPdf, getPdfPath } from "./pdf.js";

// Stript onnodige data
function toPublicContract( contract ){

    return { id: contract.id, reference: contract.reference, status: contract.status };

}

async function findContract( id ){

    const contract = await Contract.findByPk( id );

    if( !contract ) throw new HttpError( 404, "Contract niet gevonden" );

    return contract;

}

// Loopt op de achtergrond, na het antwoord aan de gebruiker
async function processContract( contract ){

    try {

        // Bootst een trage taak na, zodat je de status ziet veranderen
        await new Promise( resolve => setTimeout( resolve, 3000 ) );

        await createPdf( contract );
        await contract.update({ status: "ready" });

    } catch( error ){

        console.error( "PDF maken mislukt:", error );
        await contract.update({ status: "failed" });

    }

    await publish( `contract.${contract.status}`, toPublicContract( contract ) );

}

export async function createContract( data ){

    const contract = await Contract.create( data );
    const response = toPublicContract( contract );

    // Bewust geen await: de PDF mag later klaar zijn
    processContract( contract ).catch( error => console.error( "Verwerking mislukt:", error ) );

    return response;

}

export async function getContract( id ){

    return toPublicContract( await findContract( id ) );

}

export async function getContractPdf( id ){

    const contract = await findContract( id );

    if( contract.status !== "ready" ) throw new HttpError( 409, "Het contract is nog niet klaar" );

    return getPdfPath( contract.id );

}