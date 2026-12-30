import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import app from "../src/app.js";
import ApiKey from "../src/data/api-key.model.js";
import sequelize from "../src/data/database.js";

let server;
let created;

function call( method, path, key, body ){

    return fetch( `http://127.0.0.1:${server.address().port}${path}`, {
        method,
        headers: { "Content-Type": "application/json", "X-API-Key": key },
        body: body && JSON.stringify( body )
    });

}

// Een onbekend contract: 404 betekent dat de key aanvaard is, 401 dat hij geweigerd is
async function tryKey( key ){

    return ( await call( "GET", "/contracts/11111111-1111-4111-8111-111111111111", key ) ).status;

}

before( async () => {

    server = app.listen( 0 );
    await once( server, "listening" );

});

after( async () => {

    if( created ) await ApiKey.destroy({ where: { id: created.id } });

    await sequelize.close();
    server.close();
    server.closeAllConnections();

});

test( "een nieuwe API-key werkt en wordt enkel als hash bewaard", async () => {

    const response = await call( "POST", "/api-keys", process.env.CONTRACT_API_KEY, { name: "Test" });

    created = await response.json();

    assert.equal( response.status, 201 );
    assert.equal( await tryKey( created.key ), 404 );

    const saved = JSON.stringify( await ApiKey.findByPk( created.id ) );

    assert.ok( !saved.includes( created.key ) );

});

test( "de lijst toont nooit de volledige key of de hash", async () => {

    const list = await ( await call( "GET", "/api-keys", process.env.CONTRACT_API_KEY ) ).json();
    const item = list.find( apiKey => apiKey.id === created.id );

    assert.equal( item.key, undefined );
    assert.equal( item.keyHash, undefined );
    assert.equal( item.revoked, false );

});

test( "met een gewone API-key kun je geen keys beheren: 403", async () => {

    assert.equal( ( await call( "GET", "/api-keys", created.key ) ).status, 403 );

});

test( "een ingetrokken API-key werkt niet meer: 401", async () => {

    const response = await call( "DELETE", `/api-keys/${created.id}`, process.env.CONTRACT_API_KEY );

    assert.equal( response.status, 204 );
    assert.equal( await tryKey( created.key ), 401 );

});
