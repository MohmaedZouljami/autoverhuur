import assert from "node:assert/strict";
import { test } from "node:test";
import { calculatePrice, countDays } from "../src/business/price.js";

test( "dezelfde begin- en einddatum telt als 1 dag", () => {

    assert.equal( countDays( "2027-03-01", "2027-03-01" ), 1 );

});

test( "de eerste en de laatste dag tellen allebei mee", () => {

    assert.equal( countDays( "2027-03-01", "2027-03-03" ), 3 );

});

test( "een periode over twee maanden wordt juist geteld", () => {

    assert.equal( countDays( "2027-02-27", "2027-03-02" ), 4 );

});

test( "de prijs is het aantal dagen maal de dagprijs, afgerond op 2 cijfers", () => {

    // 3 * 49.99 geeft in JavaScript 149.97000000000003 zonder afronding
    assert.equal( calculatePrice( "2027-03-01", "2027-03-03", 49.99 ), 149.97 );

});
