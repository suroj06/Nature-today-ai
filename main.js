const $ = (id) => document.getElementById(id);
const state = { location: "Siliguri, IN", weather: null, aqi: null, latitude: 26.7271, longitude: 88.3953 };
const date = new Date();
$("dateLabel").textContent = date.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"}).toUpperCase();
$("dismissAd").addEventListener("click",()=>document.querySelector(".announcement").remove());
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function setOutdoor(score){$("outdoorScore").textContent=score;$("scoreBar").style.width=score+"%";$("outdoorGrade").textContent=score>75?"Lovely day":score>55?"Fair conditions":"Take it gently";$("bestWindow").textContent=score>70?"10 AM – 1 PM":"Late morning";}
function renderWeather(data){state.weather=data;const c=Math.round(data.current.temperature_2m);$("temperature").innerHTML=`${c}°<small>C</small>`;$("feelsLike").textContent=Math.round(data.current.apparent_temperature)+"°";$("wind").innerHTML=`${Math.round(data.current.wind_speed_10m)}<small> km/h</small>`;const code=data.current.weather_code;const desc=code===0?"Clear skies":code<3?"Partly cloudy":code<50?"Cloudy":code<70?"Rain nearby":code<80?"Showers possible":"Weather changing";$("weatherDesc").textContent=desc;let score=Math.max(28,Math.min(96,Math.round(92-Math.abs(c-23)*2-data.current.wind_speed_10m*.5-(code>=51?18:0))));setOutdoor(score);renderForecast(data);$("updatedAt").textContent="Live weather · just now";}
function weatherIcon(code){if(code===0)return "☀️";if(code<=2)return "🌤️";if(code===3)return "☁️";if(code<50)return "🌫️";if(code<70)return "🌧️";if(code<80)return "🌨️";return "⛈️";}
function renderForecast(data){
 const hourly=data.hourly, daily=data.daily;
 if(hourly?.time){const now=new Date();let start=hourly.time.findIndex(t=>new Date(t)>=now);if(start<0)start=0;const items=hourly.time.slice(start,start+8).map((t,i)=>{const n=start+i;const label=i===0?"Now":new Date(t).toLocaleTimeString([], {hour:"numeric"});return `<div class="hour-item"><span>${label}</span><b>${weatherIcon(hourly.weather_code[n])}</b><strong>${Math.round(hourly.temperature_2m[n])}°</strong><small>☂ ${hourly.precipitation_probability[n]??0}%</small></div>`;});$("hourlyForecast").innerHTML=items.join("");}
 if(daily?.time){const items=daily.time.map((t,i)=>`<div class="daily-item"><span>${i===0?"Today":new Date(t+"T12:00:00").toLocaleDateString([], {weekday:"short"})}</span><b>${weatherIcon(daily.weather_code[i])}</b><span class="daily-rain">☂ ${daily.precipitation_probability_max?.[i]??0}%</span><strong>${Math.round(daily.temperature_2m_max[i])}° <small>${Math.round(daily.temperature_2m_min[i])}°</small></strong></div>`);$("dailyForecast").innerHTML=items.join("");}
 if(data.daily?.sunrise?.[0]&&data.daily?.sunset?.[0]){$("daylight").textContent=(()=>{const a=new Date(data.daily.sunrise[0]),b=new Date(data.daily.sunset[0]),m=(b-a)/60000;return `${Math.floor(m/60)}h ${Math.round(m%60)}m`;})();const fmt=v=>new Date(v).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"});document.querySelector(".sun-times").innerHTML=`<span>↑ ${fmt(data.daily.sunrise[0])}</span><span>↓ ${fmt(data.daily.sunset[0])}</span>`;}
}
async function getWeather(lat=26.7271,lon=88.3953,name="Siliguri, IN"){try{const url=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max&forecast_days=7&timezone=auto`;const r=await fetch(url);if(!r.ok)throw Error("weather unavailable");const d=await r.json();renderWeather(d);state.latitude=lat;state.longitude=lon;state.location=name;$("locationName").textContent=name;if(d.daily){const rise=new Date(d.daily.sunrise[0]),set=new Date(d.daily.sunset[0]);const mins=(set-rise)/60000;$("daylight").textContent=`${Math.floor(mins/60)}h ${Math.round(mins%60)}m`;}$("updatedAt").textContent="Live weather · "+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});}catch(e){toast("Could not refresh live weather. Showing sample conditions.");}}
async function getAQI(lat=26.7271,lon=88.3953){try{const r=await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi`);if(!r.ok)throw Error();const d=await r.json();const v=d.current.us_aqi;$("aqi").innerHTML=`${Math.round(v)}<small> AQI</small>`;$("aqiLabel").textContent=v<=50?"Good":v<=100?"Moderate":v<=150?"Unhealthy for sensitive groups":"Unhealthy";}catch(e){/* keep sample AQI */}}
async function searchPlaceWeather(query){
  const status=$("placeSearchStatus"),button=$("placeSearchBtn");
  status.textContent="Searching for that place…";button.disabled=true;
  try{
    const url=`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=en&format=json`;
    const response=await fetch(url);if(!response.ok)throw Error("Place search unavailable");
    const result=await response.json();
    if(!result.results?.length){status.textContent="No matching place found. Try another city or town name.";return;}
    const place=result.results[0];
    const label=[place.name,place.admin1,place.country].filter(Boolean).join(", ");
    status.textContent=`Loading live weather for ${label}…`;
    await Promise.all([getWeather(place.latitude,place.longitude,label),getAQI(place.latitude,place.longitude)]);
    status.textContent=`Showing current weather for ${label}. Search another place anytime.`;
    $("placeSearchInput").value="";
  }catch(error){status.textContent="Could not search right now. Please check your internet and try again.";}
  finally{button.disabled=false;}
}
$("placeSearchForm").addEventListener("submit",event=>{event.preventDefault();const query=$("placeSearchInput").value.trim();if(query)searchPlaceWeather(query);});
async function refresh(){toast("Refreshing outdoor conditions…");await Promise.all([getWeather(state.latitude,state.longitude,state.location),getAQI(state.latitude,state.longitude)]);$("placeSearchStatus").textContent=`Showing weather for ${state.location}.`;}
$("refreshBtn").addEventListener("click",refresh);
$("trailBtn").addEventListener("click",()=>toast("Trail discovery is coming soon."));
$("prevInsight").onclick=()=>$("insightRail").scrollBy({left:-260,behavior:"smooth"});
$("nextInsight").onclick=()=>$("insightRail").scrollBy({left:260,behavior:"smooth"});

// Browser location is optional; the app remains usable without granting it.
if(navigator.geolocation){navigator.geolocation.getCurrentPosition(pos=>{const {latitude,longitude}=pos.coords;getWeather(latitude,longitude,"Your location");getAQI(latitude,longitude);},()=>{getWeather();getAQI();},{timeout:5000});}else{getWeather();getAQI();}

const panel=$("agentPanel"),welcome=$("agentWelcome"),log=$("chatLog");
function openAgent(){panel.classList.add("open");$("chatInput").focus()}
function closeAgent(){panel.classList.remove("open")}
$("agentFab").onclick=openAgent;$("agentOpen").onclick=openAgent;$("agentClose").onclick=closeAgent;$("askPlan").onclick=()=>{openAgent();sendMessage("Plan my day outside based on today's conditions.");};
function addMessage(text,who){const el=document.createElement("div");el.className="message "+who;el.textContent=text;log.appendChild(el);log.scrollTop=log.scrollHeight;}
function localReply(q){
  const s=q.toLowerCase();
  const temp=state.weather?.current?.temperature_2m;
  const wind=state.weather?.current?.wind_speed_10m;
  const aqi=$("aqi").textContent;
  const weather=$("weatherDesc").textContent;
  const place=state.location || "your area";
  const conditions=temp==null?"the sample conditions":`${Math.round(temp)}°C, ${Math.round(wind||0)} km/h wind and ${aqi}`;
  const has=(...words)=>words.some(w=>s.includes(w));

  if(has("hello","hi","hey","নমস্কার","হ্যালো","হাই"))
    return "Hello! I’m Nature Today’s demo outdoor guide. I can help you understand the weather dashboard, prepare for a walk, or plan a simple outdoor break.";
  if(has("plan","2-hour","day outside","ঘুরতে","প্ল্যান","পরিকল্পনা"))
    return `Here’s a gentle outdoor plan for ${place}:\n\n• Start with a 15–20 minute easy walk.\n• Pause in a shaded green space and notice the plants and birds.\n• Explore at a relaxed pace, then take a short rest.\n• Bring drinking water and sun protection.\n\nDashboard snapshot: ${conditions} (${weather}). Check a current local forecast and official alerts before leaving.`;
  if(has("pack","bring","কী নেব","কি নেব","সঙ্গে নেব"))
    return "For a simple day outdoors, pack drinking water, comfortable shoes, a light layer, sun protection, your phone, and a small bag for your own litter. Add rain protection if showers are forecast.";
  if(has("aqi","air quality","pollution","বায়ু","বাতাসের গুণ"))
    return `The dashboard currently shows ${aqi}. AQI is a general guide to air quality; lower values usually indicate cleaner air. If you are sensitive to pollution, check the latest local advisory before strenuous outdoor activity.`;
  if(has("temperature","hot","cold","গরম","ঠান্ডা","তাপমাত্রা"))
    return `The latest dashboard reading for ${place} is ${temp==null?"not available yet":Math.round(temp)+"°C"}; the weather description is ${weather.toLowerCase()}. Refresh the dashboard for an updated reading.`;
  if(has("rain","umbrella","বৃষ্টি","ছাতা"))
    return `The current dashboard description is ${weather.toLowerCase()}. It does not provide a detailed rain probability here, so check a local hourly forecast before going out. Carry a light rain layer if showers are possible.`;
  if(has("walk","good","outside","বাইরে","হাঁটতে"))
    return `The dashboard currently shows ${conditions} and ${weather.toLowerCase()}. That is a useful starting point for deciding about a relaxed walk, but check local forecasts and air-quality alerts first. Choose a shaded, familiar route and take water.`;
  if(has("moon","night","চাঁদ","রাত"))
    return "For an evening sky-watch, choose a safe, familiar open place away from bright lights. Check cloud cover and local conditions, and avoid isolated areas.";
  if(has("weather","আবহাওয়া","আবহাওয়া"))
    return `For ${place}, the dashboard currently shows ${weather.toLowerCase()}, ${conditions}. Tap the refresh icon to request the latest available weather and air-quality readings.`;
  if(has("thank","ধন্যবাদ"))
    return "You’re welcome! Take care outdoors, and remember that the nature observations on this demo dashboard may be illustrative rather than live measurements.";
  return `I’m the Nature Today demo guide, so I can answer common outdoor-planning questions rather than every open-ended question. I can help with weather, AQI, walking plans, packing lists, rain preparation, and evening sky-watching. The dashboard for ${place} currently shows ${conditions}.`;
}
async function sendMessage(text){
  const q=(text||$("chatInput").value).trim();
  if(!q)return;
  welcome.style.display="none";
  $("chatInput").value="";
  addMessage(q,"user");
  const typing=document.createElement("div");
  typing.className="message ai";
  typing.textContent="Thinking…";
  log.appendChild(typing);
  log.scrollTop=log.scrollHeight;

  try {
    const response=await fetch("/api/agent",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q,context:{location:state.location,temperature:state.weather?.current?.temperature_2m,weather:$("weatherDesc").textContent,aqi:$("aqi").textContent}})});
    if(response.ok){const data=await response.json();typing.textContent=(data.mode==="gemini"&&data.reply)?data.reply:localReply(q);}
    else typing.textContent=localReply(q);
  } catch { typing.textContent=localReply(q); }
  log.scrollTop=log.scrollHeight;
}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();sendMessage();});
document.querySelectorAll(".suggestions button").forEach(b=>b.addEventListener("click",()=>sendMessage(b.textContent)));
