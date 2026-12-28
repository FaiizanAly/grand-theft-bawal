/* GTB v3.4: optional local touring preferences and garage paint. No new assets,
   render passes, physics changes or external services. */
const tourWeather=['Clear','Cloudy','Light Rain','Rain','Thunderstorm','Winter Fog','Dust Haze','Snowfall'];
const tourTimes={dawn:6.7,day:12,evening:17.2,blue:18.8,night:22};
const tourPaints=[['Crimson','#c52d38'],['Pearl white','#e8e5db'],['Midnight','#222b36'],['Sapphire','#315a85'],['British green','#31594b'],['Champagne','#b9a077'],['Silver','#b4b8b8'],['Teal','#37756d']];
let weatherOverride='auto',worldClockPaused=false;
function restoreTourPrefs(data){
 weatherOverride=tourWeather.includes(data?.weatherOverride)?data.weatherOverride:'auto';
 worldClockPaused=data?.worldClockPaused===true;
}
function setTourWorld(mode,time,freeze){
 if(mode!=='auto'&&!tourWeather.includes(mode))return false;
 if(time!=='current'&&!Object.prototype.hasOwnProperty.call(tourTimes,time))return false;
 weatherOverride=mode;worldClockPaused=freeze===true;
 if(time!=='current')gameHour=tourTimes[time];
 if(mode!=='auto'){weather=mode;setWeatherVisual(mode)}
 weatherAt=clock+weatherDuration(weather);updateWeather(0);persist();return true;
}
function tourDestinations(){
 const station=senthalPlaces.find(p=>p.name==='Senthal Railway Station');
 return [
  {name:'Senthal railway station',x:station.x,z:station.z},
  {name:'Faizan Enterprises',x:senthalShowroom.x,z:senthalShowroom.z},
  {name:'Senthal mela park',x:217,z:-350},
  {...districtPlaces.find(p=>p.name==='Sunehri City')},
  {name:'Sunehri lakeside',x:lakePlace.x,z:lakePlace.z+lakePlace.rz+7},
  {...districtPlaces.find(p=>p.name==='Surajpur Village')},
  {...districtPlaces.find(p=>p.name==='Kisan Mandi')}
 ];
}
function guideTour(index){
 let p=tourDestinations()[index];if(!p)return false;
 let road=snapNav(p.x,p.z);if(!road)return false;
 let route=routeToPin(road.x,road.z);if(!route.length)return false;
 setNavPin(road.x,road.z);return true;
}
// A slow angle drift and speed-adaptive framing; yaw remains user-controlled
// and the existing camera obstruction solver is retained.
function tourCamera(yaw,pitch,speed,t,driving){
 let pace=clamp(Math.abs(speed)/22,0,1);
 return {angle:yaw+Math.sin(t*.24)*(.37+pace*.12),pitch:clamp(pitch+.04+pace*.055,-.09,1.13),distance:(driving?8.2:6.5)*(1.36+pace*.30),lead:driving?1.15+pace*1.45:0,fov:(PI/3)+pace*.12};
}
function tourOwnedSlot(c){
 if(!c||!c.purchased||!Number.isInteger(c.ownedSlot))return -1;
 let i=c.ownedSlot;if(i<0||i>=ownedVehicles.length||ownedVehicles[i].type!==c.type)return -1;return i;
}
function canTourPaint(c){
 return Boolean(c&&c===ride&&!c.ai&&!c.police&&(c===starterCar||tourOwnedSlot(c)>=0)&&Math.abs(c.s)<1&&nearService()&&!wanted);
}
function tourPaint(c,color,upi=false){
 if(!canTourPaint(c)||!tourPaints.some(p=>p[1]===color)||c.color===color)return false;
 const price=250;if((upi?bankBalance:money)<price)return false;
 if(upi)bankBalance-=price;else money-=price;
 c.color=color;let i=tourOwnedSlot(c);if(i>=0)ownedVehicles[i].color=color;
 persist();return true;
}
function refreshTourMenu(){
 $('tourWeather').value=weatherOverride;
 $('tourTime').value='current';$('tourFreeze').checked=worldClockPaused;
 $('tourPaint').disabled=!canTourPaint(ride);
 $('tourPaintCash').disabled=$('tourPaintUPI').disabled=!canTourPaint(ride);
 $('tourPaintStatus').textContent=canTourPaint(ride)?vehicleName(ride)+' · ₹250 per repaint':'Stop your personal vehicle at a service station with no wanted level.';
}
function setupTourMenu(){
 for(let [i,p] of tourDestinations().entries()){let option=document.createElement('option');option.value=String(i);option.textContent=p.name;$('tourDestination').appendChild(option)}
 for(let [name,color] of tourPaints){let option=document.createElement('option');option.value=color;option.textContent=name;$('tourPaint').appendChild(option)}
 $('tourDestination').value='0';$('tourPaint').value=tourPaints[0][1];
 $('tourApply').onclick=()=>{$('tourStatus').textContent=setTourWorld($('tourWeather').value,$('tourTime').value,$('tourFreeze').checked)?'World settings applied.':'Choose valid world settings.'};
 $('tourRoute').onclick=()=>{$('tourStatus').textContent=guideTour(Number($('tourDestination').value))?(navPin?'Route pinned on map. Continue game to drive there.':'You are already near this destination.'):'No route available.'};
 for(let [id,upi] of [['tourPaintCash',false],['tourPaintUPI',true]])$(id).onclick=()=>{$('tourPaintStatus').textContent=tourPaint(ride,$('tourPaint').value,upi)?'Repainted! ₹250 paid.':'Stop at a service station, select a different colour and check your balance.'};
 refreshTourMenu();
}
