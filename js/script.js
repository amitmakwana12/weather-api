
const API_KEY = 'e0806e0647054e959ae71346250310';
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const statusEl = document.getElementById('status');
const errorEl = document.getElementById('error');
const forecastBtn = document.getElementById('forecastBtn');
const forecastContainer = document.getElementById('forecastContainer');

// Sidebar navigation
document.querySelectorAll('.sidebar a').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
    const target = document.getElementById(link.dataset.section);
    target.classList.add('active');
  });
});

searchBtn.addEventListener('click', getWeather);
cityInput.addEventListener('keyup', e => { if (e.key === 'Enter') getWeather(); });
forecastBtn.addEventListener('click', getForecast);

function setLoading(isLoading) {
  if (isLoading) {
    statusEl.textContent = 'Loading...';
    document.body.classList.add('loading');
    searchBtn.disabled = true;
    forecastBtn.disabled = true;
  } else {
    statusEl.textContent = '';
    document.body.classList.remove('loading');
    searchBtn.disabled = false;
    forecastBtn.disabled = false;
  }
}

function showError(msg) { errorEl.hidden = false; errorEl.textContent = msg; }
function clearError() { errorEl.hidden = true; errorEl.textContent = ''; }
function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

let currentCity = 'Delhi';

// Get current weather
async function getWeather() {
  clearError();
  const city = cityInput.value.trim() || 'Delhi';
  currentCity = city;
  setLoading(true);
  try {
    const url = `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${encodeURIComponent(city)}&aqi=no`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('City not found or API error');
    const data = await res.json();

    document.getElementById('cityName').textContent = data.location.name;
    document.getElementById('temp').textContent = `${data.current.temp_c} °C`;
    document.getElementById('humidity').textContent = `${data.current.humidity} %`;
    document.getElementById('condition').textContent = capitalize(data.current.condition.text);
    document.getElementById('wind').textContent = `${data.current.wind_kph} km/h`;
    document.getElementById('todayIcon').src = `https:${data.current.condition.icon}`;
    document.getElementById('todayIcon').alt = data.current.condition.text;

    forecastContainer.innerHTML = ''; // clear previous forecast
  } catch (err) {
    console.error(err);
    showError(err.message || 'Error fetching current weather.');
  } finally {
    setLoading(false);
  }
}

// Get 7-day forecast
async function getForecast() {
  clearError();
  setLoading(true);
  try {
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodeURIComponent(currentCity)}&days=7&aqi=no&alerts=no`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Error fetching forecast');
    const data = await res.json();

    forecastContainer.innerHTML = '';
    data.forecast.forecastday.forEach(day => {
      const card = document.createElement('div');
      card.className = 'forecast-card';
      const date = new Date(day.date);
      const options = { weekday: 'short', day: 'numeric', month: 'short' };
      card.innerHTML = `
        <p>${date.toLocaleDateString('en-US', options)}</p>
        <img src="https:${day.day.condition.icon}" alt="${day.day.condition.text}" />
        <p>${day.day.maxtemp_c.toFixed(0)}°C / ${day.day.mintemp_c.toFixed(0)}°C</p>
        <p>${capitalize(day.day.condition.text)}</p>
      `;
      forecastContainer.appendChild(card);
    });

  } catch (err) {
    console.error(err);
    showError(err.message || 'Error fetching forecast');
  } finally {
    setLoading(false);
  }
}

// Initial load
getWeather();
