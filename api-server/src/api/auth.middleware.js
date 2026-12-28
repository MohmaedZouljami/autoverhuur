import JSONWebToken from "jsonwebtoken";
import HttpError from "../utilities/http-error.js";

// Wie ben je? Geen geldig token: 401
export function authenticate( req, res, next ){

    const token = req.get( "Authorization" )?.split( " " ).pop();

    try {

        req.user = JSONWebToken.verify( token, process.env.JWT_SECRET );

    } catch {

        throw new HttpError( 401, "Je bent niet ingelogd" );

    }

    next();

}

// Mag je dit? Verkeerde rol: 403
export function requireRole( role ){

    return (req, res, next) => {

        if( req.user.role !== role ) throw new HttpError( 403, "Je hebt hier geen rechten voor" );

        next();

    };

}