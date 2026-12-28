import Event from "../data/event.model.js";
import Reservation from "../data/reservation.model.js";

export async function handleEvent( topic, payload ){

    console.log( `Event ontvangen: ${topic}` );

    await Event.create({ topic, payload });

    if( topic === "contract.ready" || topic === "contract.failed" ){

        await Reservation.update({ contractStatus: payload.status }, { where: { contractId: payload.id } });

    }

}

// Telt de events die de services teruggestuurd hebben
export async function getStats(){

    return {
        reservations: await Reservation.count(),
        contractsReady: await Event.count({ where: { topic: "contract.ready" } }),
        contractsFailed: await Event.count({ where: { topic: "contract.failed" } }),
        carsCreated: await Event.count({ where: { topic: "car.created" } }),
        carsUpdated: await Event.count({ where: { topic: "car.updated" } }),
        carsDeleted: await Event.count({ where: { topic: "car.deleted" } })
    };

}