import bcrypt from "bcryptjs";
import sequelize from "./database.js";
import User from "./user.model.js";

// Testaccounts, staan ook in de README
const accounts = [
    { name: "Beheerder", email: "admin@autoverhuur.be", password: process.env.ADMIN_PASSWORD, role: "admin" },
    { name: "Alice", email: "alice@test.be", password: "geheim123", role: "customer" }
];

for( const { password, ...account } of accounts ){

    const [ , created ] = await User.findOrCreate({
        where: { email: account.email },
        defaults: { ...account, passwordHash: await bcrypt.hash( password, 10 ) }
    });

    console.log( `${account.email}: ${created ? "aangemaakt" : "bestond al"}` );

}

await sequelize.close();
