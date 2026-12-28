// Alle aanvragen naar de API-server lopen via dit bestand

export const session = {
    get token(){ return localStorage.getItem( "token" ); },
    get user(){ return JSON.parse( localStorage.getItem( "user" ) ); },
    save({ token, user }){

        localStorage.setItem( "token", token );
        localStorage.setItem( "user", JSON.stringify( user ) );

    },
    clear(){

        localStorage.removeItem( "token" );
        localStorage.removeItem( "user" );

    }
};

async function request( method, path, body ){

    const headers = {};

    if( body ) headers[ "Content-Type" ] = "application/json";
    if( session.token ) headers.Authorization = `Bearer ${session.token}`;

    let response;

    try {

        response = await fetch( `/api${path}`, { method, headers, body: body && JSON.stringify( body ) });

    } catch {

        throw new Error( "De server is niet bereikbaar" );

    }

    if( !response.ok ){

        // fetch gooit zelf geen fout bij 400 of 500, dus dat doen we hier
        const data = await response.json().catch( () => ({}) );
        const error = new Error( data.error ?? `Onbekende fout (${response.status})` );

        error.status = response.status;
        throw error;

    }

    return response;

}

export async function get( path ){

    return ( await request( "GET", path ) ).json();

}

export async function getFile( path ){

    return ( await request( "GET", path ) ).blob();

}

export async function send( method, path, body ){

    const response = await request( method, path, body );

    return response.status === 204 ? null : response.json();

}
