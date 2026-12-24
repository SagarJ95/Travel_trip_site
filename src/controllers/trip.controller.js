
import { generateTravelPlan } from "../ai/agent.js";
import { buildTripContext } from "../services/tripContext.service.js";
import sequelize  from '../db/config/db.js'
import { QueryTypes } from 'sequelize';
export async function createTravelPlan(req,res,next) {
    
    try {
        const tripContext =await buildTripContext(req.body);
        console.log("tripContext>>>",tripContext)
        if (!tripContext.success) {

            return tripContext;
        }
       
        const aiPlan = await generateTravelPlan(tripContext);

       return res.json({
            success: true,
            data: {
                plan_info:tripContext.trip,
                location:
                    tripContext.location,

                weather:
                    tripContext.weather,

                trains:
                    tripContext.trains,

                flight:
                    tripContext.flights,

                hotel:
                    tripContext.hotel,

                places:
                    tripContext.places,

                route:
                    tripContext.route,

                budget:
                    tripContext.budget,

                itinerary:
                    aiPlan.itinerary,

                summary:
                    aiPlan.summary,

                tips:
                    aiPlan.tips
            }
        });

    } catch (error) {

        next(error);

    }
}

export async function saveTripPlan(req,res,next){
   
    try{
        let {plan_info,location,weather,trains,flight,hotel,places,route,budget,itinerary,summary,tips}=req.body;

        // Save Trip information
        const loc = Array.isArray(location) ? location[0] : location;

        if (!plan_info || !loc?.from?.value || !loc?.to?.value) {
            return res.status(400).json({
                success: false,
                message: "Plan information and source/destination are required"
            });
        }
        
            let tripData = {
                user_id:req.user.id,
                from_station_city:loc?.from?.value?.city,
                from_station_country:loc.from?.value?.country,
                to_station_city:loc.to?.value?.city,
                to_station_country:loc.to?.value?.country,
                budget:plan_info?.[0]?.budget,
                start_date:plan_info?.[0]?.startDate,
                end_date:plan_info?.[0]?.endDate,
                travellers:plan_info?.[0]?.travelers,
                status:2 // 1 -completed,2 - upcoming.
                
            }
            
            const query = `Insert into trips(user_id,from_station_city,from_station_country,to_station_city,to_station_country,budget,start_date,to_date,"travellers",status,"createdAt","updatedAt","expires_at") values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`;
            const values = [
                tripData.user_id,
                tripData.from_station_city,
                tripData.from_station_country,
                tripData.to_station_city,
                tripData.to_station_country,
                tripData.budget,
                tripData.start_date,
                tripData.end_date,
                tripData.travellers,
                tripData.status,
                new Date(),
                new Date(),
                new Date()
            ];

            const tripInfo = await sequelize.query(query, {
                bind: values,
                type: QueryTypes.INSERT,
                benchmark: true
            });

    
            if(tripInfo.length==0){
                return res.status(500).json({
                    success: false,
                    message: "Failed to save trip"
                });
            }

            let tripId= tripInfo?.[0]?.[0]?.id;

            //save weather
            let weatherInfo=null;
            if(!weather || weather.length > 0){
            
                const weather_query = `Insert into public.trips_weather_data(user_id,trip_id,weather_data,fetched_at,next_refresh_at) values ($1, $2, $3::jsonb, $4, $5) RETURNING *`;
                const weather_values = [
                    req.user.id,
                    tripId,
                    JSON.stringify(weather),
                    new Date(),
                    new Date(Date.now() + 6 * 60 * 60 * 1000)
                ];
    
                weatherInfo = await sequelize.query(weather_query, {
                                bind: weather_values,
                                type: QueryTypes.INSERT,
                                logging: console.log,
                                benchmark: true
                            });

               // console.log("weatherInfo:", weatherInfo);
            }
            

            //save Train data
            let trainsInfo = null;
            if(!trains || trains.length>0){
                const trains_query = `Insert into public.trips_train_data(user_id,trip_id,train_data,fetched_at,next_refresh_at) values ($1, $2, $3, $4, $5) RETURNING *`;
                const trains_values = [
                    req.user.id,
                    tripId,
                    JSON.stringify(trains),
                    new Date(),
                    new Date(Date.now() + 6 * 60 * 60 * 1000)
                ];

                trainsInfo = await sequelize.query(trains_query, {
                                bind: trains_values,
                                type: QueryTypes.INSERT,
                                logging: console.log,
                                benchmark: true
                            });

                           // console.log("trainsInfo:", trainsInfo);
            }

            //save Train data
            let flightInfo = null;
            
            if(!flight || flight.length>0){
                const flights_query = `Insert into public.trips_flight_data(user_id,trip_id,flight_data,fetched_at,next_refresh_at) values ($1, $2, $3, $4, $5) RETURNING *`;
                const flights_value = [
                    req.user.id,
                    tripId,
                    JSON.stringify(flight),
                    new Date(),
                    new Date(Date.now() + 6 * 60 * 60 * 1000)
                ];

                 
                 flightInfo = await sequelize.query(flights_query, {
                                bind: flights_value,
                                type: QueryTypes.INSERT,
                                logging: console.log,
                                benchmark: true
                            });

                         //    console.log("flightInfo:", flightInfo);
            }

            //save hotel data
            
            let hotelInfo = null;
            if(!hotel || hotel.length>0){
                const hotels_query = `Insert into public.trips_hotel_data(user_id,trip_id,hotel_data,fetched_at,next_refresh_at) values ($1, $2, $3, $4, $5) RETURNING *`;
                const hotels_value = [
                    req.user.id,
                    tripId,
                    JSON.stringify(hotel),
                    new Date(),
                    new Date(Date.now() + 6 * 60 * 60 * 1000)
                ];

                 hotelInfo = await sequelize.query(hotels_query, {
                                bind: hotels_value,
                                type: QueryTypes.INSERT,
                                logging: console.log,
                                benchmark: true
                            });

                            console.log("hotelInfo:", hotelInfo);
            }

            //save route data
            let routeInfo = null;
            if(!route || route.length>0){
                const routes_query = `Insert into public.trips_route_data(user_id,trip_id,route_data,fetched_at,next_refresh_at) values ($1, $2, $3, $4, $5) RETURNING *`;
                const routes_value = [
                    req.user.id,
                    tripId,
                    JSON.stringify(route),
                    new Date(),
                    new Date(Date.now() + 6 * 60 * 60 * 1000)
                ];
               

                const routeInfo1 = await sequelize.query(routes_query, {
                                bind: routes_value,
                                type: QueryTypes.INSERT,
                                logging: console.log,
                                benchmark: true
                            });

               
                
            }

            //save place data
            let placeInfo = null
            if(!places || places.length>0){
               
                const places_query = `Insert into public.trips_place_data(user_id,trip_id,place_data,fetched_at,next_refresh_at) values ($1, $2, $3, $4, $5) RETURNING *`;
                const places_value = [
                     req.user.id,
                    tripId,
                    JSON.stringify(places),
                    new Date(),
                    new Date(Date.now() + 6 * 60 * 60 * 1000)
                ];

                 
                 placeInfo = await sequelize.query(places_query, {
                                bind: places_value,
                                type: QueryTypes.INSERT,
                                logging: console.log,
                                benchmark: true
                            });

                               console.log("placeInfo:", placeInfo);
            }

            //save budget data
            let budgetInfo = null
            if(!budget || budget.length>0){
                const budget_query = `Insert into public.trips_budget_data(user_id,trip_id,budget_data,fetched_at,next_refresh_at) values ($1, $2, $3, $4, $5) RETURNING *`;
                const budget_value = [
                     req.user.id,
                    tripId,
                    JSON.stringify(budget),
                    new Date(),
                    new Date(Date.now() + 6 * 60 * 60 * 1000)
                ];

                 
                budgetInfo = await sequelize.query(budget_query, {
                                bind: budget_value,
                                type: QueryTypes.INSERT,
                                logging: console.log,
                                benchmark: true
                            });

                    console.log("budgetInfo:", budgetInfo);
            }

            //save itinerary data
            let itineraryInfo = null;
            if(!itinerary || itinerary.length>0){
                const itinerary_query = `Insert into public.trips_itinerary_data(user_id,trip_id,itinerary_data,fetched_at,next_refresh_at) values ($1, $2, $3, $4, $5) RETURNING *`;
                const itinerary_value = [
                    req.user.id,
                    tripId,
                    JSON.stringify(itinerary),
                    new Date(),
                    new Date(Date.now() + 6 * 60 * 60 * 1000)
                ];

                 itineraryInfo = await sequelize.query(itinerary_query, {
                                bind: itinerary_value,
                                type: QueryTypes.INSERT,
                                logging: console.log,
                                benchmark: true
                            });

                            console.log("itineraryInfo:", itineraryInfo);
            }


            //Summary and Tips data store 
            const summary_tip_query = `Insert into public.trips_summary_tips_data(user_id,trip_id,summary_data,tips_data,fetched_at,next_refresh_at) values ($1, $2, $3, $4, $5,$6) RETURNING *`;
            const summary_tip_value = [
                req.user.id,
                tripId,
                summary,
                tips,
                new Date(),
                new Date(Date.now() + 6 * 60 * 60 * 1000)
            ];

            let summaryInfo = await sequelize.query(summary_tip_query, {
                            bind: summary_tip_value,
                            type: QueryTypes.INSERT,
                            logging: console.log,
                            benchmark: true
                        });

            

            return res.status(201).json({
                success: true,
                message:"Travel Plan Store Successfully",
            })

            // list api - upcoming and completed
            // list api based id
            //planner api -show itenirary
            
            
     
    }catch(e){
       return res.status(500).json({
            success: false,
            message: "Failed to save Travel plan"
        });
    }
}

export async function tripList(req,res,next){

    try{
       
        const query = `select from_station_city,to_station_city,start_date,to_date,travellers,status from trips where user_id=$1`;
        const values = [req.user.id];

        const info = await sequelize.query(query,{
                bind: values
            });

        return res.status(200).json({
            success:true,
            data:info?.[0]?.length > 0 ? info?.[0] : []
        })
    }catch(e){
        return res.status(500).json({
            success:false,
            message:"Failed to trip list"
        })
    }
}

export async function tripListBasedId(req,res,next){
    try{
        let {id}=req.body;
        const userId = req.user.id;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid trip ID",
            });
            }
            
        const tripquery = `select t.from_station_city,t.to_station_city,t.start_date,t.to_date,t.travellers,t.status from trips as t 
                        where t.id = $1 and t.user_id = $2`;
        const tripValues=[id,userId]
        const tripInfo = await sequelize.query(tripquery,{
                bind: tripValues
            });


        const flightquery = `select * from trips_flight_data where user_id=$1 and trip_id = $2`;
        const flightValues = [userId,id];
       
        const flightInfo = await sequelize.query(flightquery,{
                bind: flightValues
            });

        const trainsquery = `select * from trips_train_data where user_id=$1 and trip_id = $2`;
        const trainsValues = [userId,id];
         const trainsInfo = await sequelize.query(trainsquery,{
                bind: trainsValues
            });

        const hotelquery = `select * from trips_hotel_data where user_id=$1 and trip_id = $2`;
        const hotelValues = [userId,id]
         const hotelInfo = await sequelize.query(hotelquery,{
                bind: hotelValues
            });

        const placequery = `select * from trips_place_data where user_id=$1 and trip_id = $2`;
        const placeValues = [userId,id]
         const placeInfo = await sequelize.query(placequery,{
                bind: placeValues
            });

        const budgetquery = `select * from trips_budget_data where user_id=$1 and trip_id = $2`;
         const budgetValues = [userId,id]
         const budgetInfo = await sequelize.query(budgetquery,{
                bind: budgetValues
            });

        const itineraryquery = `select * from trips_itinerary_data where user_id=$1 and trip_id = $2`;
         const itineraryValues = [userId,id]
         const itineraryInfo = await sequelize.query(itineraryquery,{
                bind: itineraryValues
            });

        const weatherquery = `select * from trips_weather_data where user_id=$1 and trip_id = $2`;
        const weatherValues = [userId,id]
         const weatherInfo = await sequelize.query(weatherquery,{
                bind: weatherValues
            });

        const summaryquery = `select * from trips_summary_tips_data where user_id=$1 and trip_id = $2`;
        const summaryValues = [userId,id]
         const summaryInfo = await sequelize.query(summaryquery,{
                bind: summaryValues
            });

        return res.status(200).json({
            success:true,
            data:[
                tripInfo.length>0 ? tripInfo?.[0] : [],
                trainsInfo.length>0 ? trainsInfo?.[0] : [],
                flightInfo.length>0 ? flightInfo?.[0] : [],
                weatherInfo.length>0 ? weatherInfo?.[0] : [],
                hotelInfo.length>0 ? hotelInfo?.[0] : [],
                placeInfo.length>0 ? placeInfo?.[0] : [],
                budgetInfo.length>0 ? budgetInfo?.[0] : [],
                itineraryInfo.length>0 ? itineraryInfo?.[0] : [],
                summaryInfo.length>0 ? summaryInfo?.[0] : []

            ]
        })
    }catch(e){
        return res.status(500).json({
            success:false,
            message:"Failed to trip list"
        })
    }
}

export async function tripPlannerBasedId(req,res,next) {
    try{
        let {id}=req.body;
       const itineraryquery = `select * from trips_itinerary_data where user_id=$1 and trip_id = $2`;
       const  itineraryValues= [req.user.id,id]
        
         const itineraryInfo = await sequelize.query(itineraryquery,{
                bind: itineraryValues
            });

        return res.status(200).json({
            success:true,
            data:[
                itineraryInfo.length>0 ? itineraryInfo?.[0] : []
            ]
        })


    }catch(e){
        return res.status(500).json({
            success:false,
            message:"Failed to trip planner"
        })
    }
}