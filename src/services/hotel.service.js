import {setCache,getCache} from '../cache/cacheService.js'

export async function searchHotels({
    city,
    checkIn,
    checkOut,
    guests = 1
}) {

    try{
         const cacheKey =
        `hotel:${city}:${checkIn}:${checkOut}:${guests}`;

        // Check Redis cache
    // const cached = await getCache(cacheKey);

    // if (cached) {
    //     console.log("Hotel cache HIT");
    //     return cached;
    // }

        const url = "https://api.liteapi.travel/v3.0/hotels/rates";
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "X-API-Key": process.env.HOTEL_API_KEY,
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                cityName: city,
                countryCode: "IN",
                checkin: checkIn,
                checkout: checkOut,
                currency: "INR",
                guestNationality: "IN",
                occupancies: [
                {
                    adults:guests,
                    children: []
                }
                ]
            })
            });

            if (!response.ok) {
                const error = await response.text();
                throw new Error(`API Error ${response.status}: ${error}`);
            }

            const data = await response.json();

            
            return data.hotels.map(hotel => ({
                id: hotel.id,
                name: hotel.name,
                main_photo: hotel.main_photo,
                address: hotel.address,
                city_name: hotel.city_name || hotel.city,
                latitude:hotel.latitude,
                longitude:hotel.longitude,
                rating: hotel.rating,
                stars: hotel.stars
            }));
            
    }catch(err){
        
        throw new Error(
            `Failed to search flights from ${from} to ${to} on ${travelDate}`
        );
    }
}