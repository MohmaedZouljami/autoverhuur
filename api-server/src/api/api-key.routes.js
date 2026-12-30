import { Router } from "express";
import * as ContractClient from "../data/contract.client.js";
import { authenticate, requireRole } from "./auth.middleware.js";

const router = Router();

// De contractservice beheert de keys, de API-server controleert wie eraan mag
router.use( authenticate, requireRole( "admin" ) );

router.get( "/", async (req, res) => {

    res.json( await ContractClient.fetchApiKeys() );

});

router.post( "/", async (req, res) => {

    res.status( 201 ).json( await ContractClient.createApiKey( req.body ) );

});

router.delete( "/:id", async (req, res) => {

    await ContractClient.revokeApiKey( req.params.id );

    res.status( 204 ).end();

});

export default router;
