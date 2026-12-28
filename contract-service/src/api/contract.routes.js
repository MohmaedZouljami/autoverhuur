import { Router } from "express";
import { z } from "zod";
import * as ContractService from "../business/contract.service.js";
import HttpError from "../utilities/http-error.js";
import { requireApiKey } from "./api-key.middleware.js";

const router = Router();

const contractSchema = z.object({
    reference: z.string().min( 1 ).max( 100 ),
    customerName: z.string().min( 1 ).max( 100 ),
    carName: z.string().min( 1 ).max( 110 ),
    startDate: z.string().date(),
    endDate: z.string().date(),
    totalPrice: z.number().positive()
});

// Alle routes hieronder hebben een geldige API-key nodig
router.use( requireApiKey );

router.param( "id", (req, res, next, id) => {

    if( !z.string().uuid().safeParse( id ).success ) throw new HttpError( 400, "Ongeldig id" );

    next();

});

router.post( "/", async (req, res) => {

    const result = contractSchema.safeParse( req.body );

    if( !result.success ) throw new HttpError( 400, "Ongeldige contractgegevens" );

    const contract = await ContractService.createContract( result.data );

    // 202: aanvaard, maar nog niet klaar
    res.status( 202 ).json( contract );

});

router.get( "/:id", async (req, res) => {

    res.json( await ContractService.getContract( req.params.id ) );

});

router.get( "/:id/pdf", async (req, res) => {

    res.sendFile( await ContractService.getContractPdf( req.params.id ) );

});

export default router;