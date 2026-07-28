# SkyCast – Weather Monitoring Dashboard

SkyCast is a responsive weather dashboard built with **Next.js** and **React** that provides real-time weather information, hourly forecasts, and 4-day forecasts for cities worldwide using the OpenWeather API. The application also supports browser geolocation, recent search history, and client-side caching to improve the user experience.

---

## 🚀 Features

- 🌍 Detects the user's current location using the Geolocation API.
- 🔍 Search weather by city name.
- 🌡️ Displays current weather conditions including:
  - Temperature
  - Weather description
  - Weather icon
- ⏰ Shows the next 5 forecast intervals.
- 📅 Displays a 4-day weather forecast.
- 🔄 Switch between Celsius, Fahrenheit, and Kelvin.
- 📝 Stores the last 5 searched cities using LocalStorage.
- ⚡ Client-side caching for recently searched cities, reducing repeat search response time from approximately **60 ms to 5 ms**.
- 🚫 Handles invalid city names with user-friendly error messages.

---

## 🛠️ Tech Stack

- **Frontend:** Next.js, React
- **Language:** JavaScript
- **API:** OpenWeather API
- **HTTP Client:** Axios
- **Storage:** LocalStorage
- **Browser APIs:** Geolocation API

---

## 📂 Project Structure

```
weather-forecast-app/
│
├── app/
│   ├── page.js
│   ├── layout.js
│   ├── globals.css
│
├── public/
├── package.json
└── README.md
```

---

## ⚙️ Installation


```bash
cd skycast-weather-dashboard
```

### Install dependencies

```bash
npm install
```

### Create an environment file

Create a file named `.env.local` in the root directory.


You can obtain an API key from:

https://openweathermap.org/api

### Start the development server

```bash
npm run dev
```

Visit

```
http://localhost:3000
```

---

## 💡 How It Works

1. On launch, the application requests the user's location.
2. If permission is granted, it displays weather information for the current location.
3. Users can search for any city worldwide.
4. Weather data is cached locally for recently searched cities to avoid unnecessary API requests.
5. Search history is persisted using LocalStorage for quick access.

---

## 🔮 Future Improvements

- Cache expiry mechanism
- True LRU cache implementation
- Loading spinner during API requests
- Weather-based dynamic backgrounds
- Responsive mobile-first design improvements
- Additional weather metrics (humidity, wind speed, pressure)
- Air Quality Index (AQI) support
- Favorite cities feature

---

## 👨‍💻 Author

**Yash Agarwal**

LinkedIn: www.linkedin.com/in/yash-agarwal-062408321

GitHub: https://github.com/YashAgarwal2006

---

## 📄 License

This project is open source and available under the MIT License.