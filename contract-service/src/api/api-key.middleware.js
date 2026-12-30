import { isValidKey } from "../business/api-key.service.js";
import HttpError from "../utilities/http-error.js";

// Aanvaardt de hoofdkey uit .env en elke actieve key uit de database
export async function requireApiKey( req, res, next ){

    const key = req.get( "X-API-Key" );

    req.isMasterKey = Boolean( key ) && key === process.env.CONTRACT_API_KEY;

    if( !req.isMasterKey && !( key && await isValidKey( key ) ) ) throw new HttpError( 401, "Ongeldige of ontbrekende API-key" );

    next();

}

// Keys beheren mag enkel met de hoofdkey, en die kent alleen de API-server
export function requireMasterKey( req, res, next ){

    if( !req.isMasterKey ) throw new HttpError( 403, "Met deze API-key kun je geen keys beheren" );

    next();

}
