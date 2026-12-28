import { Router } from "express";
import { z } from "zod";
import * as AuthService from "../business/auth.service.js";
import HttpError from "../utilities/http-error.js";

const router = Router();

const registerSchema = z.object({
    name: z.string().trim().min( 2 ).max( 100 ),
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min( 8 ).max( 72 )
});

router.post( "/register", async (req, res) => {

    const result = registerSchema.safeParse( req.body );

    if( !result.success ) throw new HttpError( 400, "Naam, geldig e-mailadres en wachtwoord (min. 8 tekens) zijn verplicht" );

    const user = await AuthService.register( result.data );

    res.status( 201 ).json( user );

});

export default router;