import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import Express from "express";

// Integratietest: echte routes en echte database, met een nagebootste autoservice
const CAR = { id: 999999, brand: "Test", model: "Auto", licensePlate: "TEST", pricePerDay: 49.99 };
const EMAIL = `test-${Date.now()}@test.be`;
const PASSWORD = "geheim123";

const fakeCarService = Express()
    .get( "/cars", (req, res) => res.json([ CAR ]) )
    .get( `/cars/${CAR.id}`, (req, res) => res.json( CAR ) )
    .get( "/cars/:id", (req, res) => res.status( 404 ).json({ error: "Auto niet gevonden" }) )
    .listen( 0 );

await once( fakeCarService, "listening" );

// Eerst het adres instellen, pas daarna de app laden
process.env.CAR_SERVICE_URL = `http://127.0.0.1:${fakeCarService.address().port}`;

const { default: app } = await import( "../src/app.js" );
const { default: sequelize } = await import( "../src/data/database.js" );
const { default: User } = await import( "../src/data/user.model.js" );
const { default: Reservation } = await import( "../src/data/reservation.model.js" );

let server;
let token;
let reservationId;

async function call( method, path, body, useToken = true ){

    const headers = { "Content-Type": "application/json" };

    if( useToken && token ) headers.Authorization = `Bearer ${token}`;

    const response = await fetch( `http://127.0.0.1:${server.address().port}/api${path}`, {
        method,
        headers,
        body: body && JSON.stringify( body )
    });

    return { status: response.status, body: response.status === 204 ? null : await response.json() };

}

before( async () => {

    server = app.listen( 0 );
    await once( server, "listening" );

});

after( async () => {

    // Ruimt alles op wat deze test heeft aangemaakt
    const user = await User.findOne({ where: { email: EMAIL } });

    if( user ){

        await Reservation.destroy({ where: { userId: user.id } });
        await user.destroy();

    }

    await sequelize.close();
    server.close();
    server.closeAllConnections();
    fakeCarService.close();
    fakeCarService.closeAllConnections();

});

test( "POST /auth/register maakt een klant aan zonder de hash terug te geven", async () => {

    const { status, body } = await call( "POST", "/auth/register", { name: "Test", email: EMAIL, password: PASSWORD, role: "admin" });

    assert.equal( status, 201 );
    assert.equal( body.role, "customer" );
    assert.equal( body.passwordHash, undefined );

});

test( "POST /auth/register weigert ongeldige gegevens en een dubbel e-mailadres", async () => {

    assert.equal( ( await call( "POST", "/auth/register", { name: "A" }) ).status, 400 );
    assert.equal( ( await call( "POST", "/auth/register", { name: "Test", email: EMAIL, password: PASSWORD }) ).status, 409 );

});

test( "POST /auth/login geeft enkel met het juiste wachtwoord een token", async () => {

    assert.equal( ( await call( "POST", "/auth/login", { email: EMAIL, password: "fout" }) ).status, 401 );

    const { status, body } = await call( "POST", "/auth/login", { email: EMAIL, password: PASSWORD });

    assert.equal( status, 200 );
    assert.ok( body.token );

    token = body.token;

});

test( "GET /cars stuurt via de proxy door naar de autoservice", async () => {

    const { status, body } = await call( "GET", "/cars", undefined, false );

    assert.equal( status, 200 );
    assert.deepEqual( body, [ CAR ] );

});

test( "POST /cars, GET /stats en GET /api-keys zijn verboden voor een klant", async () => {

    assert.equal( ( await call( "POST", "/cars", CAR ) ).status, 403 );
    assert.equal( ( await call( "GET", "/stats" ) ).status, 403 );
    assert.equal( ( await call( "GET", "/api-keys" ) ).status, 403 );

});

test( "POST /reservations vraagt een login", async () => {

    const { status } = await call( "POST", "/reservations", { carId: CAR.id, startDate: "2099-01-01", endDate: "2099-01-03" }, false );

    assert.equal( status, 401 );

});

test( "POST /reservations maakt een reservatie met de juiste prijs", async () => {

    const { status, body } = await call( "POST", "/reservations", { carId: CAR.id, startDate: "2099-01-01", endDate: "2099-01-03" });

    assert.equal( status, 201 );
    assert.equal( body.totalPrice, 149.97 );
    assert.equal( body.contractStatus, "none" );

    reservationId = body.id;

});

test( "POST /reservations weigert een dubbele boeking en een onbekende auto", async () => {

    assert.equal( ( await call( "POST", "/reservations", { carId: CAR.id, startDate: "2099-01-03", endDate: "2099-01-05" }) ).status, 409 );
    assert.equal( ( await call( "POST", "/reservations", { carId: 888888, startDate: "2099-01-01", endDate: "2099-01-03" }) ).status, 404 );

});

test( "DELETE /reservations/:id annuleert de reservatie", async () => {

    assert.equal( ( await call( "DELETE", `/reservations/${reservationId}` ) ).status, 204 );
    assert.deepEqual( ( await call( "GET", "/reservations" ) ).body, [] );

});
