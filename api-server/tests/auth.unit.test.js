import assert from "node:assert/strict";
import { mock, test } from "node:test";
import JSONWebToken from "jsonwebtoken";
import { authenticate, requireRole } from "../src/api/auth.middleware.js";

// Bootst een Express-aanvraag na met alleen wat de middleware gebruikt
function fakeRequest( token ){

    return { get: () => token && `Bearer ${token}` };

}

test( "authenticate weigert een aanvraag zonder token met 401", () => {

    assert.throws( () => authenticate( fakeRequest(), {}, () => {}), { status: 401 });

});

test( "authenticate weigert een token met een verkeerde handtekening", () => {

    const token = JSONWebToken.sign({ id: 1, role: "admin" }, "verkeerd-geheim" );

    assert.throws( () => authenticate( fakeRequest( token ), {}, () => {}), { status: 401 });

});

test( "authenticate zet de gebruiker op de aanvraag bij een geldig token", () => {

    const req = fakeRequest( JSONWebToken.sign({ id: 7, role: "customer" }, process.env.JWT_SECRET ) );
    const next = mock.fn();

    authenticate( req, {}, next );

    assert.equal( req.user.id, 7 );
    assert.equal( next.mock.callCount(), 1 );

});

test( "requireRole weigert een klant op een route voor beheerders met 403", () => {

    assert.throws( () => requireRole( "admin" )({ user: { role: "customer" } }, {}, () => {}), { status: 403 });

});

test( "requireRole laat een beheerder door", () => {

    const next = mock.fn();

    requireRole( "admin" )({ user: { role: "admin" } }, {}, next );

    assert.equal( next.mock.callCount(), 1 );

});
