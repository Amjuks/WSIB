export async function searchPlaces(query: string, lat?: number, lng?: number) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return { error: 'GOOGLE_MAPS_API_KEY is missing in environment variables. Tell the user to configure it.' };
  }

  try {
    console.log(`[Tool] searchPlaces executing for query: "${query}"${lat ? ` near ${lat},${lng}` : ''}`);
    let url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&key=${apiKey}`;
    
    if (lat !== undefined && lng !== undefined) {
      url += `&location=${lat},${lng}&radius=50000`;
    }

    const res = await fetch(url);
    if (!res.ok) {
      return { error: `Google Maps API Error: ${res.status}` };
    }

    const data = await res.json();
    
    if (lat !== undefined && lng !== undefined && data.results) {
      data.results = data.results.map((place: any) => {
        if (place.geometry && place.geometry.location) {
          const placeLat = place.geometry.location.lat;
          const placeLng = place.geometry.location.lng;
          const distanceKm = calculateDistance(lat, lng, placeLat, placeLng);
          return { ...place, distanceKm: distanceKm.toFixed(2) };
        }
        return place;
      });
    }

    if (data.results && data.results.length > 5) {
      data.results = data.results.slice(0, 5);
    }

    // Clean up results to reduce tokens and ensure Maps URLs are correct
    const cleanedResults = data.results?.map((place: any) => ({
      name: place.name,
      formatted_address: place.formatted_address,
      rating: place.rating,
      user_ratings_total: place.user_ratings_total,
      price_level: place.price_level,
      types: place.types,
      distanceKm: place.distanceKm,
      maps_url: place.geometry?.location ? `https://www.google.com/maps/search/?api=1&query=${place.geometry.location.lat},${place.geometry.location.lng}&query_place_id=${place.place_id}` : null
    }));

    return { results: cleanedResults };
  } catch (error: any) {
    return { error: error.message };
  }
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c; 
}
