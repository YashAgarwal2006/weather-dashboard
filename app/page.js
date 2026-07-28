"use client"
import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

const apikey = process.env.NEXT_PUBLIC_OPEN_WEATHER_API_KEY;   //add your api key

const Weather = () => {
  const router = useRouter();
  const [city, setCity] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [unit, setUnit] = useState("C");

  const [weather, setWeather] = useState(null)
  const [icon, setIcon] = useState("")
  const [hourly, setHourly] = useState([]);
  const [daily, setDaily] = useState([])

  const [searchHistory, setSearchHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const [weatherCache, setWeatherCache] = useState({})
  const [error, setError] = useState("");

  const filteredHistory = searchHistory.filter((item) => {
    return String(item).toLowerCase().startsWith(city.toLowerCase());
  })

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        const url = `http://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apikey}`; //set url
        fetchWeatherData(url);
      })
    }
    const savedHistory = localStorage.getItem("weatherHistory");
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory));
    }

    const savedCache = localStorage.getItem("weatherCache");
    if (savedCache) {
      setWeatherCache(JSON.parse(savedCache));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("weatherCache",
      JSON.stringify(weatherCache)
    );
  }, [weatherCache])


  useEffect(() => {
    localStorage.setItem("weatherHistory", JSON.stringify(searchHistory));
  }, [searchHistory])



  const fetchWeatherData = async (url) => {
    try {
      const response = await axios.get(url);
      const data = response.data;
      setError("");
      console.log(data);
      weatherReport(data);
    } catch (err) {
      setError("City Not found");
      console.log("Error fetching weather data : ", err);
    }
  }

  const searchByCity = async (selectedCity) => {
    //try cachine
    const searchedCity = selectedCity || city;
    const key = searchedCity.toLowerCase();

    console.log("Cache:", weatherCache);
    console.log("Key:", key);
    console.log("Entry:", weatherCache[key]);

    if (weatherCache[key]) {
      console.log("Loaded from Cache");
      updateHistory(weatherCache[key].data.name);
      const start = performance.now();
      weatherReport(weatherCache[key].data);
      const end = performance.now();
      console.log("Cache time:", end - start, " ms");
      setShowHistory(false);
      setCity("");
      return;
    }


    try {
      setError("");
      const start = performance.now();
      const urlsearch = `http://api.openweathermap.org/data/2.5/weather?q=${searchedCity}&appid=${apikey}`;
      const response = await axios.get(urlsearch);
      const end = performance.now();
      console.log("Loaded from API");
      console.log("API response time:", end - start, " ms");
      const data = response.data;
      console.log(data);
      setWeatherCache(prev => {
        let updatedCache = {
          ...prev,
          [key]: {
            data: data,
            time: Date.now()
          }
        };

        const keys = Object.keys(updatedCache);
        if (keys.length > 5) {
          delete updatedCache[keys[0]];
        }
        return updatedCache;
      })
      updateHistory(data.name)
      weatherReport(data);
      setShowHistory(false);
      setCity("");
    } catch (err) {
      setError("City Not Found. Please enter a valid city name");
      console.log("Error fetching weather data : ", err);
    }
    //setCity("");
  }

  const weatherReport = async (data) => {
    setWeatherData(data);
    const urlcast = `http://api.openweathermap.org/data/2.5/forecast?q=${data.name}&appid=${apikey}`;   //url cast
    try {
      setError("");
      const response = await axios.get(urlcast);
      const forecast = response.data;
      console.log(forecast.city);
      hourForecast(forecast);
      dayForecast(forecast);
      console.log(data);

      //document.getElementById("city").innerText = data.name + ', '+data.sys.country;
      setWeather(data);
      console.log(data.name, data.sys.country);

      //updateHistory(city);

      console.log(Math.floor(data.main.temp - 273));
      //document.getElementById("temperature").innerText = Math.floor(data.main.temp-273)+"°C"

      document.getElementById("clouds").innerText = data.weather[0].description;
      console.log(data.weather[0].description);

      let icon1 = data.weather[0].icon;
      let iconurl = "https://openweathermap.org/img/wn/" + icon1 + ".png";
      setIcon(iconurl);

      console.log(showHistory);
    } catch (err) {
      console.log("Error fetching weather data : ", err);
    }
  }

  const hourForecast = (forecast) => {
    const data = forecast.list.slice(0, 5);
    setHourly(data);
  }

  const dayForecast = (forecast) => {
    let data = [];
    for (let i = 8; i < forecast.list.length; i += 8) {
      data.push(forecast.list[i]);
    }
    setDaily(data);
  }

  const convertTemp = (temp) => {
    if (unit === 'K') return temp;
    else if (unit === 'C') return temp - 273;
    return (temp - 273) * 1.8 + 32;
  }

  const updateHistory = (searchedCity) => {
    setSearchHistory(prev => {

      let updatedHistory = prev.filter(
        (item) => item.toLowerCase() !== searchedCity.toLowerCase()
      );

      updatedHistory.unshift(searchedCity);


      if (updatedHistory.length > 5) {
        updatedHistory.pop();
      }


      return updatedHistory;

    });
  }

  const deleteHistoryItem = (itemToDelete) => {
    setSearchHistory(prev => prev.filter(item => item != itemToDelete));
  }
  return (
    <div>
      <div className="header">
        <h1>SkyCast Dashboard</h1>
        <div className="search-wrapper">
          <div className="search-container">
            <input type="text" name="" id="input"
              placeholder="Enter city name" value={city}
              onFocus={() => {
                console.log("input focused")
                setShowHistory(true)
              }
              }
              onChange={(e) => setCity(e.target.value)} />

            {showHistory && searchHistory.length > 0 && (
              <div className="history-dropdown">
                {filteredHistory.map((item, index) => {
                  return (<div key={index} className="history-item"
                    onClick={() => {
                      setCity(item);
                      setShowHistory(false);
                    }}>{item}
                    <button className="delete-history"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteHistoryItem(item)
                      }}>X</button>
                  </div>);

                })}
              </div>
            )}

            <button id="search" onClick={() => {
              setShowHistory(false);
              searchByCity();
            }
            }>Search</button>
            <select id="unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="C">Celsius</option>
              <option value="F">Fahrenheit</option>
              <option value="K">Kelvin</option>
            </select>
          </div>

          {error && <p className="error-message">{error}</p>}
        </div>
      </div>

      <main>
        <div className="weather">
          <h2 id="city">
            {weather && weather.name + "," + weather.sys.country}
          </h2>
          <div className="temp-box">
            <p id="temperature">
              {weatherData &&
                Math.floor(convertTemp(weatherData.main.temp)) + "°" + unit}
            </p>
          </div>

          <span id="clouds">Broken Clouds</span><img id="img"></img>
        </div>

        <div className="divider"></div>

        <div className="forecast">
          <p className="cast-header">Upcoming forecast</p>
          <div className="templist">
            {hourly.map((item, index) => {
              let date = new Date(item.dt * 1000);
              return (
                <div className="next" key={index}>
                  <div>
                    <p className="time">
                      {date.toLocaleDateString(undefined,
                        {
                          timeZone: "Asia/Kolkata",
                          hour: "2-digit",
                          minute: "2-digit"
                        }
                      )}
                    </p>
                    <p>
                      {Math.floor(convertTemp(item.main.temp_max))}
                      {"°"}
                      {unit}
                      {" / "}
                      {Math.floor(convertTemp(item.main.temp_min))}
                      {"°"}
                      {unit}
                    </p>
                  </div>
                  <p className="desc">
                    {item.weather[0].description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </main>

      <div className="divider-2"></div>

      <div className="forecast-2">
        <p className="cast-header">Next 4 days forecast</p>
        <div className="weekF">
          {daily.map((item, index) => {
            return (
              <div className="dayF" key={index}>
                <p className="date">
                  {new Date(item.dt * 1000).toDateString()}
                </p>
                <p>
                  {Math.floor(convertTemp(item.main.temp_max))}
                  {"°"}
                  {unit}
                  {" / "}
                  {Math.floor(convertTemp(item.main.temp_min))}
                  {"°"}
                  {unit}
                </p>
                <p className="desc">
                  {item.weather[0].description}
                </p>
              </div>
            )
          })}
        </div>

      </div>
    </div>
  )
}

export default Weather;
