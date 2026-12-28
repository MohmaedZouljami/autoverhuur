import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { finished } from "node:stream/promises";
import PDFDocument from "pdfkit";

const STORAGE = path.join( import.meta.dirname, "../../storage" );

export function getPdfPath( id ){

    return path.join( STORAGE, `${id}.pdf` );

}

export async function createPdf( contract ){

    await mkdir( STORAGE, { recursive: true });

    const document = new PDFDocument({ size: "A4", margin: 60 });
    const file = createWriteStream( getPdfPath( contract.id ) );

    document.pipe( file );

    document.fontSize( 24 ).text( "Huurcontract" );
    document.moveDown();
    document.fontSize( 12 );
    document.text( `Contractnummer: ${contract.id}` );
    document.text( `Referentie: ${contract.reference}` );
    document.moveDown();
    document.text( `Huurder: ${contract.customerName}` );
    document.text( `Auto: ${contract.carName}` );
    document.text( `Periode: ${contract.startDate} tot en met ${contract.endDate}` );
    document.text( `Totale prijs: ${Number( contract.totalPrice ).toFixed( 2 )} euro` );
    document.moveDown( 4 );
    document.text( "Handtekening huurder: ______________________" );
    document.end();

    // Wacht tot het bestand volledig weggeschreven is
    await finished( file );

}