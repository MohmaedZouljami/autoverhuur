import { createHash, randomBytes } from "node:crypto";
import ApiKey from "../data/api-key.model.js";
import HttpError from "../utilities/http-error.js";

// Een key is lang en willekeurig, dus een snelle hash is hier veilig genoeg.
// Voor wachtwoorden gebruiken we bcrypt, want die zijn makkelijker te raden
function hash( key ){

    return createHash( "sha256" ).update( key ).digest( "hex" );

}

// De hash gaat nooit naar buiten
function toPublicKey( apiKey ){

    return {
        id: apiKey.id,
        name: apiKey.name,
        prefix: apiKey.prefix,
        createdAt: apiKey.createdAt,
        lastUsedAt: apiKey.lastUsedAt,
        revoked: Boolean( apiKey.revokedAt )
    };

}

export async function getApiKeys(){

    const apiKeys = await ApiKey.findAll({ order: [[ "id", "DESC" ]] });

    return apiKeys.map( toPublicKey );

}

// Enkel hier geven we de volledige key terug, daarna is hij niet meer op te vragen
export async function createApiKey( name ){

    const key = `ak_${randomBytes( 24 ).toString( "hex" )}`;
    const apiKey = await ApiKey.create({ name, prefix: key.slice( 0, 9 ), keyHash: hash( key ), lastUsedAt: null, revokedAt: null });

    return { ...toPublicKey( apiKey ), key };

}

export async function revokeApiKey( id ){

    const apiKey = await ApiKey.findByPk( id );

    if( !apiKey ) throw new HttpError( 404, "API-key niet gevonden" );

    if( !apiKey.revokedAt ) await apiKey.update({ revokedAt: new Date() });

}

export async function isValidKey( key ){

    const apiKey = await ApiKey.findOne({ where: { keyHash: hash( key ), revokedAt: null } });

    if( !apiKey ) return false;

    await apiKey.update({ lastUsedAt: new Date() });

    return true;

}
