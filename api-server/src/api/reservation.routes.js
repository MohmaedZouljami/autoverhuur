import { Router } from "express";
import { z } from "zod";
import * as ReservationService from "../business/reservation.service.js";
import HttpError from "../utilities/http-error.js";
import { authenticate } from "./auth.middleware.js";

const router = Router();

const reservationSchema = z.object({
    carId: z.number().int().positive(),
    startDate: z.string().date(),
    endDate: z.string().date()
});

// Alle routes hieronder zijn enkel voor ingelogde gebruikers
router.use( authenticate );

router.param( "id", (req, res, next, id) => {

    if( !/^[1-9]\d*$/.test( id ) ) throw new HttpError( 400, "Ongeldig id" );

    next();

});

router.get( "/", async (req, res) => {

    res.json( await ReservationService.getReservations( req.user ) );

});

router.post( "/", async (req, res) => {

    const result = reservationSchema.safeParse( req.body );

    if( !result.success ) throw new HttpError( 400, "Een auto, startdatum en einddatum (JJJJ-MM-DD) zijn verplicht" );

    const { startDate, endDate } = result.data;
    const today = new Date().toISOString().slice( 0, 10 );

    if( startDate < today ) throw new HttpError( 400, "De startdatum ligt in het verleden" );
    if( endDate < startDate ) throw new HttpError( 400, "De einddatum ligt voor de startdatum" );

    const reservation = await ReservationService.createReservation( req.user.id, result.data );

    res.status( 201 ).json( reservation );

});

router.delete( "/:id", async (req, res) => {

    await ReservationService.deleteReservation( req.user, req.params.id );

    res.status( 204 ).end();

});

router.post( "/:id/contract", async (req, res) => {

    const reservation = await ReservationService.requestContract( req.user, req.params.id );

    // 202: aanvaard, de PDF wordt nog gemaakt
    res.status( 202 ).json( reservation );

});

router.get( "/:id/contract", async (req, res) => {

    const pdf = await ReservationService.getContractPdf( req.user, req.params.id );

    res.attachment( `huurcontract-${req.params.id}.pdf` ).send( pdf );

});

export default router;