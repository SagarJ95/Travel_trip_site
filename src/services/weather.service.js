import {setCache,getCache} from '../cache/cacheService.js'

export async function getWeather(latitude, longitude) {
    
    const CacheKey = `weather:${latitude}.${longitude}`

    //const data = await getCache(CacheKey)


    // const url =
    //     `https://api.open-meteo.com/v1/forecast` +
    //     `?latitude=${latitude}` +
    //     `&longitude=${longitude}` +
    //     `&current=temperature_2m,relative_humidity_2m,precipitation,weather_code` +
    //     `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    //     `&timezone=auto`;
    //     const response = await fetch(url)
    //     console.log("response>>>",response)
    //     if(!response.ok){
    //         throw new Error("Weather API failed")
    //     }

    //     const result = await response.json();
    //     // await setCache(CacheKey,result,1800)
    //     return result


    const url = `https://api.weatherapi.com/v1/forecast.json?key=${process.env.WEATHER_API_KEY}&q=${latitude},${longitude}&days=3&aqi=no&alerts=no`;

    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) {
    throw new Error(`Weather API failed with status ${response.status}`);
    }
    const data = await response.json();

    return data.forecast.flatMap(({ forecast }) =>
        forecast.forecastday.map((day) => ({
            date: day.date,
            temperature: day.day.avgtemp_c,
            condition: day.day.condition.text,
            precipitation: day.day.totalprecip_mm,
            rain: day.day.daily_will_it_rain === 1,
        }))
        );
}

