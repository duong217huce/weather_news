window.addEventListener('DOMContentLoaded', () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
        fetchForecastByCoords(position.coords.latitude, position.coords.longitude);
      },
      () => {
        fetchWeatherByCity('Hà Nội');
        fetchForecastByCity('Hà Nội');
      }
    );
  } else {
    fetchWeatherByCity('Hà Nội');
    fetchForecastByCity('Hà Nội');
  }
});

const APP_ID = 'aca72dfc88a77fbb0250227f648c96e7';
const DEFAULT_VALUE = '--';

const searchInput = document.querySelector('#search-input');
const cityName = document.querySelector('.city-name');
const weatherState = document.querySelector('.weather-state');
const weatherIcon = document.querySelector('.weather-icon');
const temperature = document.querySelector('.temperature');
const sunrise = document.querySelector('.sunrise');
const sunset = document.querySelector('.sunset');
const humidity = document.querySelector('.humidity');
const windSpeed = document.querySelector('.wind-speed');

const hourlyList = document.querySelector('.hourly-list');
const weeklyList = document.querySelector('.weekly-list');

searchInput.addEventListener('change', (e) => {
  const city = e.target.value.trim();
  if (!city) return;
  fetchWeatherByCity(city);
  fetchForecastByCity(city);
});

// === Cập nhật UI thời tiết hiện tại ===
function updateWeatherUI(data) {
  if (!data || !data.weather) return;
  cityName.innerHTML = data.name || DEFAULT_VALUE;
  weatherState.innerHTML = data.weather[0].description || DEFAULT_VALUE;
  weatherIcon.setAttribute('src', `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`);
  temperature.innerHTML = Math.round(data.main.temp) || DEFAULT_VALUE;

  sunrise.innerHTML = moment.unix(data.sys.sunrise).format('H:mm') || DEFAULT_VALUE;
  sunset.innerHTML = moment.unix(data.sys.sunset).format('H:mm') || DEFAULT_VALUE;
  humidity.innerHTML = data.main.humidity || DEFAULT_VALUE;
  windSpeed.innerHTML = (data.wind.speed * 3.6).toFixed(1) || DEFAULT_VALUE;
}

// === Cập nhật UI dự báo theo giờ (từ forecast list) ===
function updateHourlyUI(list) {
  if (!list) {
    hourlyList.innerHTML = '<div>Không có dữ liệu dự báo giờ.</div>';
    return;
  }

  const hours = list.slice(0, 6); // 6 bản ghi = 18h tới
  let html = '<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;text-align:center;">';
  html += '<tr><th>Thời gian</th><th>Biểu tượng</th><th>Nhiệt độ</th><th>Mô tả</th></tr>';

  hours.forEach(hour => {
    const time = moment(hour.dt_txt).format('HH:mm');
    const temp = Math.round(hour.main.temp);
    const icon = hour.weather[0].icon;
    const desc = hour.weather[0].description;
    html += `
      <tr>
        <td>${time}</td>
        <td><img src="https://openweathermap.org/img/wn/${icon}.png"></td>
        <td>${temp}°C</td>
        <td>${desc}</td>
      </tr>`;
  });

  html += '</table>';
  hourlyList.innerHTML = html;
}

// === Cập nhật UI dự báo theo ngày (từ forecast list) ===
function updateWeeklyUI(list) {
  if (!list) {
    weeklyList.innerHTML = '<div>Không có dữ liệu dự báo tuần.</div>';
    return;
  }

  // Gom nhóm theo ngày, lấy lúc 12:00
  const dailyMap = {};
  list.forEach(item => {
    const date = item.dt_txt.split(" ")[0];
    const time = item.dt_txt.split(" ")[1];
    if (time === "12:00:00") dailyMap[date] = item;
  });

  const days = Object.values(dailyMap).slice(0, 7);
  let html = '<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;text-align:center;">';
  html += '<tr><th>Ngày</th><th>Biểu tượng</th><th>Nhiệt độ</th><th>Mô tả</th></tr>';

  days.forEach(day => {
    const date = moment(day.dt_txt).format('ddd, DD/MM');
    const tempMin = Math.round(day.main.temp_min);
    const tempMax = Math.round(day.main.temp_max);
    const icon = day.weather[0].icon;
    const desc = day.weather[0].description;
    html += `
      <tr>
        <td>${date}</td>
        <td><img src="https://openweathermap.org/img/wn/${icon}.png"></td>
        <td>${tempMin}°C / ${tempMax}°C</td>
        <td>${desc}</td>
      </tr>`;
  });

  html += '</table>';
  weeklyList.innerHTML = html;
}

// === Gọi API thời tiết hiện tại theo tọa độ ===
async function fetchWeatherByCoords(lat, lon) {
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${APP_ID}&units=metric&lang=vi`);
    const data = await res.json();
    if (res.ok) updateWeatherUI(data);
  } catch (err) {
    console.error('Lỗi lấy thời tiết hiện tại:', err);
  }
}

// === Gọi API thời tiết hiện tại theo tên thành phố ===
async function fetchWeatherByCity(city) {
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${APP_ID}&units=metric&lang=vi`);
    const data = await res.json();
    if (res.ok) updateWeatherUI(data);
    else cityName.innerHTML = "Không tìm thấy thành phố";
  } catch (err) {
    console.error('Lỗi lấy thời tiết theo thành phố:', err);
  }
}

// === Gọi API dự báo theo tọa độ ===
async function fetchForecastByCoords(lat, lon) {
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${APP_ID}&units=metric&lang=vi`);
    const data = await res.json();
    if (res.ok) {
      updateHourlyUI(data.list);
      updateWeeklyUI(data.list);
    } else {
      console.error("API lỗi:", data);
    }
  } catch (err) {
    console.error("Lỗi lấy dự báo:", err);
  }
}

// === Gọi API dự báo theo tên thành phố ===
async function fetchForecastByCity(city) {
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${APP_ID}&units=metric&lang=vi`);
    const data = await res.json();
    if (res.ok) {
      updateHourlyUI(data.list);
      updateWeeklyUI(data.list);
    } else {
      console.error("API lỗi:", data);
    }
  } catch (err) {
    console.error("Lỗi lấy dự báo:", err);
  }
}
