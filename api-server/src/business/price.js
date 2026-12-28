const MS_PER_DAY = 24 * 60 * 60 * 1000;

// De eerste en de laatste dag tellen allebei mee
export function countDays( startDate, endDate ){

    return ( new Date( endDate ) - new Date( startDate ) ) / MS_PER_DAY + 1;

}

export function calculatePrice( startDate, endDate, pricePerDay ){

    const total = countDays( startDate, endDate ) * pricePerDay;

    return Math.round( total * 100 ) / 100;

}