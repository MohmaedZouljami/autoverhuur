import bcrypt from "bcryptjs";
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