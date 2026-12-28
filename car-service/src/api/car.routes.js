import { Router } from "express";
import { z } from "zod";
import * as CarService from "../business/car.service.js";
import HttpError from "../utilities/http-error.js";

const router = Router();

const carSchema = z.object({
    brand: z.string().trim().min( 1 ).max( 50 ),
    model: z.string().trim().min( 1 ).max( 50 ),
    licensePlate: z.string().trim().toUpperCase().min( 1 ).max( 15 ),
    pricePerDay: z.number().positive().max( 10000 )
});

function validateCar( body ){

    const result = carSchema.safeParse( body );

    if( !result.success ) throw new HttpError( 400, "Merk, model, nummerplaat en een prijs groter dan 0 zijn verplicht" );

    return result.data;

}

// Controleert :id voor alle routes hieronder
router.param( "id", (req, res, next, id) => {

    if( !/^[1-9]\d*$/.test( id ) ) throw new HttpError( 400, "Ongeldig id" );

    next();

});

router.get( "/", async (req, res) => {

    res.json( await CarService.getCars() );

});

router.get( "/:id", async (req, res) => {

    res.json( await CarService.getCar( req.params.id ) );

});

router.post( "/", async (req, res) => {

    const car = await CarService.createCar( validateCar( req.body ) );

    res.status( 201 ).json( car );

});

router.put( "/:id", async (req, res) => {

    res.json( await CarService.updateCar( req.params.id, validateCar( req.body ) ) );

});

router.delete( "/:id", async (req, res) => {

    await CarService.deleteCar( req.params.id );

    res.status( 204 ).end();

});

export default router;