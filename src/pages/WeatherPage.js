import React, { useState, useEffect } from "react";
import axios from "axios";

export default function WeatherPage({ userTrigger }) {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "{}"));
  const [lat, setLat] = useState(user.lat || null);
  const [lon, setLon] = useState(user.lon || null);
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const API_KEY = "d55972ac70bf43ecc3a0a6411a7be056";

  // Update user from localStorage when userTrigger changes
  useEffect(() => {
    const latestUser = JSON.parse(localStorage.getItem("user") || "{}");
    setUser(latestUser);
    setLat(latestUser.lat || null);
    setLon(latestUser.lon || null);
  }, [userTrigger]);

  // If lat/lon not stored, use geolocation
  useEffect(() => {
    if (lat && lon) return;

    if (!navigator.geolocation) {
      setError("Geolocation not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude);
        setLon(position.coords.longitude);
      },
      (err) => {
        console.error(err);
        setError("Unable to get your location.");
      }
    );
  }, [lat, lon]);

  // Fetch weather using coordinates
  useEffect(() => {
    if (!lat || !lon) return;

    const fetchWeather = async () => {
      try {
        const response = await axios.get(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );
        setWeather(response.data);
        setError("");
      } catch (err) {
        console.error(err);
        setWeather(null);
        setError("Could not fetch weather for your location.");
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 60 * 1000); // refresh every 1 min
    return () => clearInterval(interval);
  }, [lat, lon, userTrigger]);

  if (!weather && !error)
    return <p style={{ color: "black" }}>Loading weather for {user.city || "Your City"}...</p>;

  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div style={{ margin: 0, padding: 0 }}>
      <div
        style={{
          backgroundColor: "rgba(0,123,255,0.2)",
          borderRadius: "15px",
          padding: "20px",
          width: "350px",
          margin: "100px auto 20px",
          textAlign: "center",
          color: "black",
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
        }}
      >
        <h1>Welcome, {user.name || "User"}!</h1>
        <h2>{user.city || "Your City"}</h2>
        <p style={{ fontSize: "2.5em", margin: "10px 0" }}>
          {Math.round(weather.main.temp)}°C
        </p>
        <p style={{ textTransform: "capitalize" }}>{weather.weather[0].description}</p>

        <div style={{ display: "flex", justifyContent: "space-around", marginTop: "15px" }}>
          <div>
            <strong>Humidity:</strong>
            <p>{weather.main.humidity}%</p>
          </div>
          <div>
            <strong>Wind:</strong>
            <p>{weather.wind.speed} m/s</p>
          </div>
          <div>
            <strong>Clouds:</strong>
            <p>{weather.clouds.all}%</p>
          </div>
        </div>

        <div style={{ marginTop: "20px", fontSize: "0.9em" }}>
          <p>Feels like: {Math.round(weather.main.feels_like)}°C</p>
        </div>
      </div>
    </div>
  );
}
