import { Router } from "express";
import { z } from "zod";
import * as ApiKeyService from "../business/api-key.service.js";
import HttpError from "../utilities/http-error.js";
import { requireApiKey, requireMasterKey } from "./api-key.middleware.js";

const router = Router();

const apiKeySchema = z.object({ name: z.string().trim().min( 1 ).max( 50 ) });

router.use( requireApiKey, requireMasterKey );

router.get( "/", async (req, res) => {

    res.json( await ApiKeyService.getApiKeys() );

});

router.post( "/", async (req, res) => {

    const result = apiKeySchema.safeParse( req.body );

    if( !result.success ) throw new HttpError( 400, "Geef de API-key een naam van maximaal 50 tekens" );

    res.status( 201 ).json( await ApiKeyService.createApiKey( result.data.name ) );

});

router.delete( "/:id", async (req, res) => {

    if( !/^[1-9]\d*$/.test( req.params.id ) ) throw new HttpError( 400, "Ongeldig id" );

    await ApiKeyService.revokeApiKey( req.params.id );

    res.status( 204 ).end();

});

export default router;
