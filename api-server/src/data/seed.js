import bcrypt from "bcryptjs";
import sequelize from "./database.js";
import User from "./user.model.js";

const [ admin, created ] = await User.findOrCreate({
    where: { email: "admin@autoverhuur.be" },
    defaults: {
        name: "Beheerder",
        passwordHash: await bcrypt.hash( process.env.ADMIN_PASSWORD, 10 ),
        role: "admin"
    }
});

console.log( created ? `Beheerder ${admin.email} aangemaakt` : "Beheerder bestond al" );

await sequelize.close();