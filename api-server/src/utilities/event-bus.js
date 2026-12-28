import { createClient } from "redis";

export async function subscribe( patterns, handler ){

    const subscriber = createClient({ url: process.env.REDIS_URL });

    subscriber.on( "error", error => console.error( "Redis-fout:", error.message ) );

    await subscriber.connect();
    await subscriber.pSubscribe( patterns, async (message, topic) => {

        try {

            await handler( topic, JSON.parse( message ) );

        } catch( error ){

            console.error( `Event ${topic} verwerken mislukt:`, error );

        }

    });

}