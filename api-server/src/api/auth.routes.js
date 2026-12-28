import { Router } from "express";
import { z } from "zod";
import * as AuthService from "../business/auth.service.js";
import HttpError from "../utilities/http-error.js";
import { authenticate } from "./auth.middleware.js";
import { loginLimiter } from "./rate-limit.middleware.js";

const router = Router();

const registerSchema = z.object({
    name: z.string().trim().min( 2 ).max( 100 ),
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min( 8 ).max( 72 )
});

const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min( 1 )
});

router.post( "/register", async (req, res) => {

    const result = registerSchema.safeParse( req.body );

    if( !result.success ) throw new HttpError( 400, "Naam, geldig e-mailadres en wachtwoord (min. 8 tekens) zijn verplicht" );

    const user = await AuthService.register( result.data );

    res.status( 201 ).json( user );

});

router.post( "/login", loginLimiter, async (req, res) => {

    const result = loginSchema.safeParse( req.body );

    if( !result.success ) throw new HttpError( 400, "E-mailadres en wachtwoord zijn verplicht" );

    res.json( await AuthService.login( result.data ) );

});

router.get( "/me", authenticate, async (req, res) => {

    res.json( await AuthService.getUser( req.user.id ) );

});

export default router;