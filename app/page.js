"use client"
import { useState,useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

const apikey= process.env.NEXT_PUBLIC_OPEN_WEATHER_API_KEY;   //add your api key

const Weather=()=>{
    const router = useRouter();
    const [city, setCity] = useState("");
    const [weatherData, setWeatherData] = useState(null);
    const [unit, setUnit] = useState("C");

    const [weather, setWeather] = useState(null)
    const [icon, setIcon] = useState("")
    const [hourly,setHourly] = useState([]);
    const [daily, setDaily] = useState([])

    useEffect(() => {
      if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition((position)=>{
          const {latitude,longitude}=position.coords;
          const url = `http://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apikey}` ; //set url
          fetchWeatherData(url);
        })
      }
    }, [])


  const fetchWeatherData=async(url)=>{
    try{
      const response = await axios.get(url);
      const data = response.data;
      console.log(data);
      weatherReport(data);
    }catch(err){
      console.log("Error fetching weather data : ",err);
    }
  }

  const searchByCity=async()=>{
    try{
      const urlsearch=`http://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apikey}`;
      const response = await axios.get(urlsearch);
      const data = response.data;
      console.log(data);
      weatherReport(data);
    }catch(err){
      console.log("Error fetching weather data : ",err);
    }
    setCity("");
  }

  const weatherReport=async(data)=>{
    setWeatherData(data);
    const urlcast = `http://api.openweathermap.org/data/2.5/forecast?q=${data.name}&appid=${apikey}`;   //url cast
    try{
      const response = await axios.get(urlcast);
      const forecast = response.data;
      console.log(forecast.city);
      hourForecast(forecast);
      dayForecast(forecast);
      console.log(data);

      //document.getElementById("city").innerText = data.name + ', '+data.sys.country;
      setWeather(data);
      console.log(data.name, data.sys.country);

      console.log(Math.floor(data.main.temp-273));
      //document.getElementById("temperature").innerText = Math.floor(data.main.temp-273)+"°C"

      document.getElementById("clouds").innerText = data.weather[0].description;
      console.log(data.weather[0].description);

      let icon1 = data.weather[0].icon;
      let iconurl = "https://openweathermap.org/img/wn/"+icon1+".png";
      setIcon(iconurl);
    }catch(err){
      console.log("Error fetching weather data : ",err);
    }
  }

  const hourForecast=(forecast)=>{
    const data = forecast.list.slice(0,5);
    setHourly(data);
  }

  const dayForecast=(forecast)=>{
    let data = [];
    for(let i=8;i<forecast.list.length;i+=8){
      data.push(forecast.list[i]);
    }
    setDaily(data);
  }

  const convertTemp=(temp)=>{
    if(unit==='K')return temp;
    else if(unit==='C')return temp-273;
    return (temp-273)*1.8 + 32;
  }

  return (
    <div>
      <div className="header">
        <h1>Weather Monitoring Dashboard</h1>
        <div className="search-container">
          <input type="text" name="" id="input" 
          placeholder="Enter city name" value={city} 
          onChange={(e)=>setCity(e.target.value)} />
          <button id="search" onClick={searchByCity}>Search</button>
          <select id="unit" value={unit} onChange={(e)=>setUnit(e.target.value)}>
            <option value="C">Celsius</option>
            <option value="F">Fahrenheit</option>
            <option value="K">Kelvin</option>
          </select>
        </div>
      </div>

      <main>
        <div className="weather">
          <h2 id="city">
            {weather && weather.name+","+weather.sys.country}
            </h2>
          <div className="temp-box">
            <p id="temperature">
              {weatherData && 
              Math.floor(convertTemp(weatherData.main.temp))+"°"+unit}
            </p>
          </div>
          
          <span id="clouds">Broken Clouds</span><img id="img"></img>
        </div>

        <div className="divider"></div>
        
        <div className="forecast">
          <p className="cast-header">Upcoming forecast</p>
          <div className="templist">
            {hourly.map((item,index)=>{
              let date = new Date(item.dt*1000);
              return(
                <div className="next" key={index}>
                  <div>
                    <p className="time">
                      {date.toLocaleDateString(undefined,
                        {
                          timeZone:"Asia/Kolkata",
                          hour:"2-digit",
                          minute:"2-digit"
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
          {daily.map((item,index)=>{
            return(
              <div className="dayF" key={index}>
                <p className="date">
                  {new Date(item.dt*1000).toDateString()}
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
