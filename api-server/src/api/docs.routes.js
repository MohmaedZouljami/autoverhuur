import path from "node:path";
import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import HttpError from "../utilities/http-error.js";

const router = Router();

// Elke service beheert zijn eigen documentatie, de API-server toont ze allemaal
function forwardDocs( serviceUrl ){

    return async (req, res) => {

        const response = await fetch( `${serviceUrl}/openapi.yaml`, { signal: AbortSignal.timeout( 5000 ) }).catch( () => null );

        if( !response?.ok ) throw new HttpError( 502, "De documentatie van deze service is niet bereikbaar" );

        res.type( "text/yaml" ).send( await response.text() );

    };

}

router.get( "/api.yaml", (req, res) => {

    res.sendFile( path.join( import.meta.dirname, "../../openapi.yaml" ) );

});

router.get( "/cars.yaml", forwardDocs( process.env.CAR_SERVICE_URL ) );
router.get( "/contracts.yaml", forwardDocs( process.env.CONTRACT_SERVICE_URL ) );

router.use( "/", swaggerUi.serve, swaggerUi.setup( null, {
    explorer: true,
    customSiteTitle: "Documentatie autoverhuur",
    swaggerOptions: {
        urls: [
            { name: "API-server", url: "/docs/api.yaml" },
            { name: "Autoservice", url: "/docs/cars.yaml" },
            { name: "Contractservice", url: "/docs/contracts.yaml" }
        ]
    }
}) );

export default router;
