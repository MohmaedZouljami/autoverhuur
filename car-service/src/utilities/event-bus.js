import { createClient } from "redis";

const publisher = createClient({ url: process.env.REDIS_URL });

publisher.on( "error", error => console.error( "Redis-fout:", error.message ) );

let connection;

export async function publish( topic, payload ){

    // Maakt enkel de eerste keer verbinding
    connection ??= publisher.connect();
    await connection;

    await publisher.publish( topic, JSON.stringify( payload ) );

}