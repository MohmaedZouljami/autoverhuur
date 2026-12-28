import HttpError from "../utilities/http-error.js";

export function requireApiKey( req, res, next ){

    const key = req.get( "X-API-Key" );

    if( !key || key !== process.env.CONTRACT_API_KEY ) throw new HttpError( 401, "Ongeldige of ontbrekende API-key" );

    next();

}