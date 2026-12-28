import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { UniqueConstraintError } from "sequelize";
import * as CarService from "../src/business/car.service.js";
import Car from "../src/data/car.model.js";
import { publisher } from "../src/utilities/event-bus.js";

// Unit test: de database en Redis worden nagebootst
const data = { brand: "Volkswagen", model: "Golf", licensePlate: "1-ABC-123", pricePerDay: 49.99 };

let car;

beforeEach( () => {

    // Zoals MySQL hem teruggeeft: de prijs is tekst en er zijn extra velden
    car = Car.build({ id: 1, ...data, pricePerDay: "49.99" });

    mock.method( car, "update", async changes => car.set( changes ) );
    mock.method( car, "destroy", async () => {});
    mock.method( Car, "create", async () => car );
    mock.method( Car, "findAll", async () => [ car ] );
    mock.method( Car, "findByPk", async id => Number( id ) === 1 ? car : null );
    mock.method( publisher, "connect", async () => {});
    mock.method( publisher, "publish", async () => {});

});

afterEach( () => mock.restoreAll() );

// Wacht tot het event op de achtergrond verstuurd is
async function sentTopic(){

    await new Promise( resolve => setImmediate( resolve ) );

    return publisher.publish.mock.calls[ 0 ]?.arguments[ 0 ];

}

test( "create: geeft de auto terug en verstuurt car.created", async () => {

    assert.deepEqual( await CarService.createCar( data ), { id: 1, ...data });
    assert.equal( await sentTopic(), "car.created" );

});

test( "read: geeft alle auto's terug zonder onnodige velden", async () => {

    assert.deepEqual( await CarService.getCars(), [ { id: 1, ...data } ] );

});

test( "read: geeft 404 als de auto niet bestaat", async () => {

    await assert.rejects( CarService.getCar( 2 ), { status: 404 });

});

test( "update: past de auto aan en verstuurt car.updated", async () => {

    const updated = await CarService.updateCar( 1, { ...data, pricePerDay: 55 });

    assert.equal( updated.pricePerDay, 55 );
    assert.equal( await sentTopic(), "car.updated" );

});

test( "delete: verwijdert de auto en verstuurt car.deleted", async () => {

    await CarService.deleteCar( 1 );

    assert.equal( car.destroy.mock.callCount(), 1 );
    assert.equal( await sentTopic(), "car.deleted" );

});

test( "een dubbele nummerplaat geeft 409", async () => {

    mock.method( Car, "create", async () => { throw new UniqueConstraintError({}); });

    await assert.rejects( CarService.createCar( data ), { status: 409 });

});
