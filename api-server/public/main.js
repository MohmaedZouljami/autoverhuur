import { get, getFile, send, session } from "./api.js";

const $ = selector => document.querySelector( selector );
const euro = amount => amount.toLocaleString( "nl-BE", { style: "currency", currency: "EUR" });

let pollTimer;

// ---------- Hulpfuncties ----------

// Maakt een HTML-element. Tekst wordt nooit als HTML gelezen, dat voorkomt XSS
function create( tag, props = {}, ...children ){

    const element = Object.assign( document.createElement( tag ), props );

    element.append( ...children );

    return element;

}

function showMessage( text, isError = false ){

    $( "#message" ).textContent = text;
    $( "#message" ).className = isError ? "error" : "";
    $( "#message" ).hidden = !text;

}

// Voert een actie uit, toont fouten en blokkeert de knop zolang het duurt
async function run( action, button ){

    if( button ) button.disabled = true;

    try {

        await action();

    } catch( error ){

        // Token verlopen: opnieuw inloggen
        if( error.status === 401 && session.token ){

            session.clear();
            showPage( "login" );
            showMessage( "Je sessie is verlopen, log opnieuw in", true );

        } else showMessage( error.message, true );

    } finally {

        if( button ) button.disabled = false;

    }

}

function actionButton( text, action, className = "" ){

    const button = create( "button", { type: "button", textContent: text, className });

    button.addEventListener( "click", () => run( action, button ) );

    return button;

}

function plate( text ){

    return create( "div", { className: "plate" }, create( "span", {}, text ) );

}

// ---------- Pagina's ----------

const pages = { cars: loadCars, reservations: loadReservations, login: () => {}, admin: loadAdmin };

function showPage( name ){

    const role = session.user?.role;

    clearTimeout( pollTimer );
    showMessage( "" );

    document.querySelectorAll( "main > section" ).forEach( section => section.hidden = section.id !== name );
    document.querySelectorAll( "nav button" ).forEach( button => {

        const needs = button.dataset.role;

        button.classList.toggle( "active", button.dataset.page === name );
        button.hidden = needs === "guest" && role || needs === "user" && !role || needs === "admin" && role !== "admin";

    });

    run( pages[ name ] );

}

// ---------- Auto's ----------

async function loadCars(){

    $( "#car-list" ).replaceChildren( "Auto's laden..." );

    const cars = await get( "/cars" ).catch( error => {

        $( "#car-list" ).replaceChildren( "De auto's konden niet geladen worden." );
        throw error;

    });

    $( "#car-list" ).replaceChildren( ...cars.map( car => create( "article", { className: "card" },
        create( "h2", {}, `${car.brand} ${car.model}` ),
        plate( car.licensePlate ),
        create( "p", { className: "price" }, create( "strong", {}, euro( car.pricePerDay ) ), " per dag" ),
        actionButton( "Reserveren", () => reserve( car ), "primary" )
    ) ) );

    if( !cars.length ) $( "#car-list" ).replaceChildren( "Er zijn nog geen auto's." );

}

async function reserve( car ){

    if( !session.token ){

        showPage( "login" );
        return showMessage( "Log eerst in om te reserveren", true );

    }

    if( !$( "#period" ).reportValidity() ) return;

    const { startDate, endDate } = Object.fromEntries( new FormData( $( "#period" ) ) );
    const reservation = await send( "POST", "/reservations", { carId: car.id, startDate, endDate });

    showPage( "reservations" );
    showMessage( `${reservation.carName} gereserveerd voor ${euro( reservation.totalPrice )}` );

}

// ---------- Reservaties ----------

const statusText = {
    none: "Nog geen contract",
    pending: "Contract wordt gemaakt...",
    ready: "Contract klaar",
    failed: "Contract mislukt"
};

async function loadReservations(){

    const reservations = await get( "/reservations" );

    $( "#reservation-list" ).replaceChildren( ...reservations.map( reservation => {

        const { id, carName, startDate, endDate, totalPrice, contractStatus } = reservation;
        const buttons = create( "div", { className: "row" } );

        if( contractStatus === "none" || contractStatus === "failed" ) buttons.append( actionButton( "Contract aanvragen", async () => {

            await send( "POST", `/reservations/${id}/contract` );
            await loadReservations();

        }, "primary" ) );

        if( contractStatus === "ready" ) buttons.append( actionButton( "Contract downloaden", () => download( id ), "primary" ) );

        buttons.append( actionButton( "Annuleren", async () => {

            await send( "DELETE", `/reservations/${id}` );
            await loadReservations();
            showMessage( "Reservatie geannuleerd" );

        }) );

        return create( "div", { className: "item" },
            create( "div", {},
                create( "h2", {}, carName ),
                create( "p", {}, `${startDate} tot en met ${endDate}, ${euro( totalPrice )}` ),
                create( "span", { className: `status ${contractStatus}` }, statusText[ contractStatus ] )
            ),
            buttons
        );

    }) );

    if( !reservations.length ) $( "#reservation-list" ).replaceChildren( "Je hebt nog geen reservaties." );

    // Zolang er een contract gemaakt wordt, kijken we elke 2 seconden opnieuw
    clearTimeout( pollTimer );

    if( reservations.some( reservation => reservation.contractStatus === "pending" ) && !$( "#reservations" ).hidden ){

        pollTimer = setTimeout( () => run( loadReservations ), 2000 );

    }

}

async function download( id ){

    const url = URL.createObjectURL( await getFile( `/reservations/${id}/contract` ) );

    create( "a", { href: url, download: `huurcontract-${id}.pdf` }).click();
    setTimeout( () => URL.revokeObjectURL( url ), 1000 );

}

// ---------- Beheer ----------

const statLabels = {
    reservations: "Reservaties",
    contractsReady: "Contracten gemaakt",
    contractsFailed: "Contracten mislukt",
    carsCreated: "Auto's toegevoegd",
    carsUpdated: "Auto's aangepast",
    carsDeleted: "Auto's verwijderd"
};

async function loadAdmin(){

    $( "#new-key" ).hidden = true;

    const [ stats, cars ] = await Promise.all([ get( "/stats" ), get( "/cars" ) ]);

    $( "#stats" ).replaceChildren( ...Object.entries( statLabels ).map( ([ key, label ]) =>
        create( "div", {}, create( "strong", {}, String( stats[ key ] ) ), label )
    ) );

    $( "#admin-cars" ).replaceChildren( ...cars.map( car => create( "div", { className: "item" },
        create( "div", {}, create( "h2", {}, `${car.brand} ${car.model}` ), create( "p", {}, `${car.licensePlate}, ${euro( car.pricePerDay )} per dag` ) ),
        create( "div", { className: "row" },
            actionButton( "Aanpassen", () => editCar( car ) ),
            actionButton( "Verwijderen", async () => {

                await send( "DELETE", `/cars/${car.id}` );
                await loadAdmin();
                showMessage( `${car.brand} ${car.model} verwijderd` );

            })
        )
    ) ) );

    await loadKeys();

}

async function loadKeys(){

    const keys = await get( "/api-keys" );

    $( "#key-list" ).replaceChildren( ...keys.map( key => {

        const lastUsed = key.lastUsedAt ? `laatst gebruikt op ${new Date( key.lastUsedAt ).toLocaleString( "nl-BE" )}` : "nog niet gebruikt";
        const item = create( "div", { className: "item" },
            create( "div", {}, create( "h2", {}, key.name ), create( "p", {}, `${key.prefix}..., ${lastUsed}` ) )
        );

        item.append( key.revoked ? create( "span", { className: "status failed" }, "Ingetrokken" ) : actionButton( "Intrekken", async () => {

            await send( "DELETE", `/api-keys/${key.id}` );
            await loadKeys();
            showMessage( `API-key "${key.name}" ingetrokken` );

        }) );

        return item;

    }) );

    if( !keys.length ) $( "#key-list" ).replaceChildren( "Er zijn nog geen API-keys." );

}

function editCar( car ){

    const form = $( "#car-form" );

    for( const [ key, value ] of Object.entries( car ) ) form.elements[ key ].value = value;

    form.querySelector( "h2" ).textContent = "Auto aanpassen";
    form.elements.brand.focus();

}

// ---------- Formulieren ----------

function onSubmit( selector, action ){

    $( selector ).addEventListener( "submit", event => {

        event.preventDefault();

        const form = event.target;

        run( () => action( Object.fromEntries( new FormData( form ) ), form ), form.querySelector( "button.primary" ) );

    });

}

async function login( email, password ){

    session.save( await send( "POST", "/auth/login", { email, password }) );
    showPage( "cars" );
    showMessage( `Welkom, ${session.user.name}` );

}

onSubmit( "#login-form", async ({ email, password }, form) => {

    await login( email, password );
    form.reset();

});

onSubmit( "#register-form", async (data, form) => {

    await send( "POST", "/auth/register", data );
    await login( data.email, data.password );
    form.reset();

});

onSubmit( "#car-form", async ({ id, pricePerDay, ...data }, form) => {

    const car = { ...data, pricePerDay: Number( pricePerDay ) };

    if( id ) await send( "PUT", `/cars/${id}`, car );
    else await send( "POST", "/cars", car );

    form.reset();
    await loadAdmin();
    showMessage( "Auto opgeslagen" );

});

onSubmit( "#key-form", async (data, form) => {

    const { key } = await send( "POST", "/api-keys", data );

    form.reset();
    await loadKeys();
    $( "#new-key code" ).textContent = key;
    $( "#new-key" ).hidden = false;

});

$( "#car-form" ).addEventListener( "reset", event => {

    // reset() maakt verborgen velden niet leeg
    event.target.elements.id.value = "";
    event.target.querySelector( "h2" ).textContent = "Auto toevoegen";

});

$( "#period" ).addEventListener( "submit", event => event.preventDefault() );

// ---------- Start ----------

document.querySelectorAll( "nav button[data-page]" ).forEach( button => {

    button.addEventListener( "click", () => showPage( button.dataset.page ) );

});

$( "#logout" ).addEventListener( "click", () => {

    session.clear();
    showPage( "cars" );

});

const today = new Date().toISOString().slice( 0, 10 );

for( const input of $( "#period" ).querySelectorAll( "input" ) ) input.min = input.value = today;

showPage( "cars" );
