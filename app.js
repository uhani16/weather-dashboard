const API_KEY = "41b1f103e2df675c0859fc8a5a2efb91";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locBtn = document.getElementById("locBtn");
const todayBox = document.getElementById("todayBox");

const cityName = document.getElementById("cityName");
const temp = document.getElementById("temp");
const wind = document.getElementById("wind");
const humidity = document.getElementById("humidity");
const weatherIcon = document.getElementById("weatherIcon");
const description = document.getElementById("description");

const forecastDiv = document.getElementById("forecast");
const recentDropdown = document.getElementById("recentDropdown");

// -----------------------
// FETCH WEATHER BY CITY
// -----------------------
async function getWeather(city) {

    const geoURL = `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}`;

    const geoRes = await fetch(geoURL);
    const geoData = await geoRes.json();

    if (!geoData.length) {
        alert("City not found!");
        return;
    }

    const lat = geoData[0].lat;
    const lon = geoData[0].lon;

    getWeatherByCoords(lat, lon, geoData[0].name);
}

// ---------------------------
// FETCH WEATHER BY COORDS
// ---------------------------
async function getWeatherByCoords(lat, lon, place) {

    const todayURL =
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;

    const forecastURL =
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;

    const todayData = await fetch(todayURL).then(r => r.json());
    const foreData = await fetch(forecastURL).then(r => r.json());

    // --- TODAY ---
    const today = new Date().toISOString().split("T")[0];
    cityName.innerText = `${place} (${today})`;

    temp.innerText = `Temperature: ${todayData.main.temp}°C`;
    wind.innerText = `Wind: ${todayData.wind.speed} M/S`;
    humidity.innerText = `Humidity: ${todayData.main.humidity}%`;
    description.innerText = todayData.weather[0].description;

    weatherIcon.src =
        `https://openweathermap.org/img/wn/${todayData.weather[0].icon}@2x.png`;

    // --- FORECAST ---
    forecastDiv.innerHTML = "";

    const daily = {};

    foreData.list.forEach(item => {
        const date = item.dt_txt.split(" ")[0];
        if (!daily[date]) daily[date] = item;
    });

    Object.keys(daily).slice(1, 6).forEach(date => {
        const f = daily[date];

        forecastDiv.innerHTML += `
            <div class="bg-gray-600 text-white p-4 rounded shadow">
                <p class="font-semibold">(${date})</p>
                <img src="https://openweathermap.org/img/wn/${f.weather[0].icon}.png">
                <p>Temp: ${f.main.temp}°C</p>
                <p>Wind: ${f.wind.speed} M/S</p>
                <p>Humidity: ${f.main.humidity}%</p>
            </div>
        `;
    });
}

// ---------------------------
// SEARCH BTN CLICK
// ---------------------------
searchBtn.addEventListener("click", () => {
    if (cityInput.value.trim() !== "") {
        getWeather(cityInput.value.trim());
    }
});

// ---------------------------
// USE CURRENT LOCATION
// ---------------------------
locBtn.addEventListener("click", () => {
    navigator.geolocation.getCurrentPosition(pos => {
        getWeatherByCoords(
            pos.coords.latitude,
            pos.coords.longitude,
            "Your Location"
        );
    });
});
