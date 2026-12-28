import bcrypt from "bcryptjs";
import JSONWebToken from "jsonwebtoken";
import { UniqueConstraintError } from "sequelize";
import User from "../data/user.model.js";
import HttpError from "../utilities/http-error.js";

// Stript onnodige data: de hash mag nooit naar buiten
function toPublicUser( user ){

    return { id: user.id, name: user.name, email: user.email, role: user.role };

}

export async function register({ name, email, password }){

    const passwordHash = await bcrypt.hash( password, 10 );

    try {

        const user = await User.create({ name, email, passwordHash });

        return toPublicUser( user );

    } catch( error ){

        if( error instanceof UniqueConstraintError ) throw new HttpError( 409, "E-mailadres is al in gebruik" );

        throw error;

    }

}

export async function login({ email, password }){

    const user = await User.findOne({ where: { email } });
    const valid = user && await bcrypt.compare( password, user.passwordHash );

    // Bewust dezelfde fout voor beide gevallen
    if( !valid ) throw new HttpError( 401, "E-mailadres of wachtwoord is fout" );

    const token = JSONWebToken.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" });

    return { token, user: toPublicUser( user ) };

}

export async function getUser( id ){

    const user = await User.findByPk( id );

    if( !user ) throw new HttpError( 404, "Gebruiker niet gevonden" );

    return toPublicUser( user );

}