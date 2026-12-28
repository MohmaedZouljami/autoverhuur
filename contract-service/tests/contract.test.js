import assert from "node:assert/strict";
import { once } from "node:events";
import { rm } from "node:fs/promises";
import { after, before, mock, test } from "node:test";
import { z } from "zod";
import app from "../src/app.js";
import { getPdfPath } from "../src/business/pdf.js";
import Contract from "../src/data/contract.model.js";
import sequelize from "../src/data/database.js";
import { publisher } from "../src/utilities/event-bus.js";

// Contract test: krijgt de API-server precies het antwoord waar hij op rekent?
const contractSchema = z.object({
    id: z.string().uuid(),
    reference: z.string(),
    status: z.enum([ "pending", "ready", "failed" ])
}).strict();

const data = {
    reference: "contract-test",
    customerName: "Test",
    carName: "Test Auto",
    startDate: "2099-01-01",
    endDate: "2099-01-03",
    totalPrice: 149.97
};

let server;
let id;

function call( method, path, body, key = process.env.CONTRACT_API_KEY ){

    return fetch( `http://127.0.0.1:${server.address().port}/contracts${path}`, {
        method,
        headers: { "Content-Type": "application/json", ...( key && { "X-API-Key": key }) },
        body: body && JSON.stringify( body )
    });

}

before( async () => {

    // Geen echte events, anders telt een draaiende API-server ze mee
    mock.method( publisher, "connect", async () => {});
    mock.method( publisher, "publish", async () => {});

    server = app.listen( 0 );
    await once( server, "listening" );

});

after( async () => {

    if( id ){

        await Contract.destroy({ where: { id } });
        await rm( getPdfPath( id ), { force: true });

    }

    await sequelize.close();
    server.close();
    server.closeAllConnections();

});

test( "zonder geldige X-API-Key: 401 met een foutmelding", async () => {

    for( const key of [ null, "verkeerd" ] ){

        const response = await call( "POST", "", data, key );

        assert.equal( response.status, 401 );
        assert.equal( typeof ( await response.json() ).error, "string" );

    }

});

test( "ongeldige gegevens: 400", async () => {

    assert.equal( ( await call( "POST", "", { reference: "x" }) ).status, 400 );

});

test( "contract aanvragen: 202 met id, reference en status pending", async () => {

    const response = await call( "POST", "", data );
    const contract = contractSchema.parse( await response.json() );

    assert.equal( response.status, 202 );
    assert.equal( contract.reference, data.reference );
    assert.equal( contract.status, "pending" );

    id = contract.id;

});

test( "PDF opvragen voor hij klaar is: 409", async () => {

    assert.equal( ( await call( "GET", `/${id}/pdf` ) ).status, 409 );

});

test( "na verwerking: status ready, een echte PDF en een event", async () => {

    let contract;

    // Wacht maximaal 10 seconden
    for( let i = 0; i < 40 && contract?.status !== "ready"; i++ ){

        await new Promise( resolve => setTimeout( resolve, 250 ) );
        contract = contractSchema.parse( await ( await call( "GET", `/${id}` ) ).json() );

    }

    assert.equal( contract.status, "ready" );

    const response = await call( "GET", `/${id}/pdf` );
    const pdf = Buffer.from( await response.arrayBuffer() );

    assert.equal( response.status, 200 );
    assert.match( response.headers.get( "content-type" ), /application\/pdf/ );
    assert.equal( pdf.subarray( 0, 4 ).toString(), "%PDF" );

    const [ topic, message ] = publisher.publish.mock.calls[ 0 ].arguments;

    assert.equal( topic, "contract.ready" );
    assert.deepEqual( contractSchema.parse( JSON.parse( message ) ), contract );

});

test( "onbekend contract: 404", async () => {

    assert.equal( ( await call( "GET", "/11111111-1111-4111-8111-111111111111" ) ).status, 404 );

});
