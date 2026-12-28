import Car from "./car.model.js";
import sequelize from "./database.js";

// Enkel als er nog geen auto's zijn, anders komen verwijderde auto's telkens terug
if( await Car.count() === 0 ){

    await Car.bulkCreate([
        { brand: "Volkswagen", model: "Golf", licensePlate: "1-ABC-123", pricePerDay: 49.99 },
        { brand: "Toyota", model: "Yaris", licensePlate: "2-DEF-456", pricePerDay: 39.99 },
        { brand: "Volvo", model: "XC40", licensePlate: "1-GHJ-789", pricePerDay: 79.99 }
    ]);

    console.log( "Testauto's aangemaakt" );

} else console.log( "Er zijn al auto's" );

await sequelize.close();
