export function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("locationUnsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: Math.round(coords.accuracy),
        captured_at: new Date().toISOString()
      }),
      (error) => reject(new Error(
        error.code === 1 ? "locationDenied" :
        error.code === 2 ? "locationUnavailable" :
        "locationTimeout"
      )),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  });
}
