const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./editor.main-_JLbhrMP.js","./editor-CiRpT3TV.css"])))=>i.map(i=>d[i]);
(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))o(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const c of r.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&o(c)}).observe(document,{childList:!0,subtree:!0});function n(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(i){if(i.ep)return;i.ep=!0;const r=n(i);fetch(i.href,r)}})();function ie(e,t,n){const o=document.createElement(e);return o.className=t,n!==void 0&&(o.textContent=n),o}let yn=0;function G(e,t){e.textContent=t,e.classList.add("show"),window.clearTimeout(yn),yn=window.setTimeout(()=>{e.classList.remove("show")},1600)}function Sn(e,t){let i=0,r=0;const c=()=>{i&&window.clearTimeout(i),r&&window.clearInterval(r),i=0,r=0};e.addEventListener("pointerdown",a=>{e.disabled||(a.preventDefault(),t(),i=window.setTimeout(()=>{r=window.setInterval(()=>{if(e.disabled){c();return}t()},70)},380))}),e.addEventListener("pointerup",c),e.addEventListener("pointerleave",c),e.addEventListener("pointercancel",c),e.addEventListener("blur",c),e.addEventListener("click",a=>{a.pointerType||t()})}function Ei(){document.getElementById("seo-fallback")?.remove()}function Ii(e){document.title!==e.title&&(document.title=e.title),_e('meta[name="description"]',"content",e.description),_e('meta[property="og:title"]',"content",e.title),_e('meta[property="og:description"]',"content",e.description),_e('meta[name="twitter:title"]',"content",e.title),_e('meta[name="twitter:description"]',"content",e.description)}function _e(e,t,n){const o=document.querySelector(e);o&&o.getAttribute(t)!==n&&o.setAttribute(t,n)}function re(e,t,n){const o=rn(e,t),i=n[t];if(i===void 0||!Number.isFinite(i))return o;const r=e.tweakRanges[t];return Io(i,r.min,r.max)}function rn(e,t){const n=e.elevatorDefaults;switch(t){case"cars":return e.defaultCars;case"maxSpeed":return n.maxSpeed;case"weightCapacity":return n.weightCapacity;case"doorCycleSec":return Eo(n.doorOpenTicks,n.doorTransitionTicks)}}function sn(e,t,n){const o=rn(e,t),i=e.tweakRanges[t].step/2;return Math.abs(n-o)>i}function To(e,t){const n={};for(const o of we){const i=t[o];i!==void 0&&sn(e,o,i)&&(n[o]=i)}return n}const we=["cars","maxSpeed","weightCapacity","doorCycleSec"];function Ri(e,t){const{doorOpenTicks:n,doorTransitionTicks:o}=e.elevatorDefaults,i=Eo(n,o),r=Io(n/(i*it),.1,.9),c=Math.max(2,Math.round(t*it)),a=Math.max(1,Math.round(c*r)),s=Math.max(1,Math.round((c-a)/2));return{openTicks:a,transitionTicks:s}}function Eo(e,t){return(e+2*t)/it}function an(e,t){const n=e.elevatorDefaults,o=re(e,"maxSpeed",t),i=re(e,"weightCapacity",t),r=re(e,"doorCycleSec",t),{openTicks:c,transitionTicks:a}=Ri(e,r);return{...n,maxSpeed:o,weightCapacity:i,doorOpenTicks:c,doorTransitionTicks:a}}function Mi(e,t){if(e<1||t<1)return[];const n=[];for(let o=0;o<t;o+=1)n.push(Math.min(e-1,Math.floor(o*e/t)));return n}function xi(e,t){const n=e.tweakRanges.cars;if(n.min===n.max)return e.ron;const o=Math.round(re(e,"cars",t)),i=an(e,t),r=Mi(e.stops.length,o),c=e.stops.map((s,l)=>`        StopConfig(id: StopId(${l}), name: ${Xt(s.name)}, position: ${K(s.positionM)}),`).join(`
`),a=r.map((s,l)=>Pi(l,i,s,Ai(l,o))).join(`
`);return`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: ${Xt(e.buildingName)},
        stops: [
${c}
        ],
    ),
    elevators: [
${a}
    ],
    simulation: SimulationParams(ticks_per_second: ${K(it)}),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: ${e.passengerMeanIntervalTicks},
        weight_range: (${K(e.passengerWeightRange[0])}, ${K(e.passengerWeightRange[1])}),
    ),
)`}const it=60;function Io(e,t,n){return Math.min(n,Math.max(t,e))}function Ai(e,t){return t>=3?`Car ${String.fromCharCode(65+e)}`:`Car ${e+1}`}function Pi(e,t,n,o){const i=t.bypassLoadUpPct!==void 0?`
            bypass_load_up_pct: Some(${K(t.bypassLoadUpPct)}),`:"",r=t.bypassLoadDownPct!==void 0?`
            bypass_load_down_pct: Some(${K(t.bypassLoadDownPct)}),`:"";return`        ElevatorConfig(
            id: ${e}, name: ${Xt(o)},
            max_speed: ${K(t.maxSpeed)}, acceleration: ${K(t.acceleration)}, deceleration: ${K(t.deceleration)},
            weight_capacity: ${K(t.weightCapacity)},
            starting_stop: StopId(${n}),
            door_open_ticks: ${t.doorOpenTicks}, door_transition_ticks: ${t.doorTransitionTicks},${i}${r}
        ),`}function Xt(e){if(/[\\"\n]/.test(e))throw new Error(`scenario name contains illegal RON character: ${JSON.stringify(e)}`);return`"${e}"`}function K(e){return Number.isInteger(e)?`${e}.0`:String(e)}const Ro={cars:{min:1,max:6,step:1},maxSpeed:{min:.5,max:12,step:.5},weightCapacity:{min:200,max:2500,step:100},doorCycleSec:{min:2,max:12,step:.5}};function Ge(e){return Array.from({length:e},()=>1)}const he=5,Li=[{name:"Keynote lets out",durationSec:45,ridersPerMin:110,originWeights:Array.from({length:he},(e,t)=>t===he-1?8:1),destWeights:[5,2,1,1,0]},{name:"Crowd thins out",durationSec:90,ridersPerMin:18,originWeights:Ge(he),destWeights:Ge(he)},{name:"Quiet between talks",durationSec:135,ridersPerMin:4,originWeights:Ge(he),destWeights:Ge(he)}],Bi={id:"convention-burst",label:"Convention center",configFilename:"convention_burst.ron",description:"Five-floor convention center. A keynote ends and 200+ riders spill into the elevators at once — an acute stress test rather than a day cycle.",defaultStrategy:"etd",phases:Li,seedSpawns:120,featureHint:"A keynote just ended and 200+ attendees flood the elevators at once. Watch which strategies keep up and which drown.",buildingName:"Convention Center",stops:[{name:"Lobby",positionM:0},{name:"Exhibit Hall",positionM:4},{name:"Mezzanine",positionM:8},{name:"Ballroom",positionM:12},{name:"Keynote Hall",positionM:16}],defaultCars:4,elevatorDefaults:{maxSpeed:3.5,acceleration:2,deceleration:2.5,weightCapacity:1500,doorOpenTicks:300,doorTransitionTicks:60},tweakRanges:{...Ro,cars:{min:1,max:6,step:1}},passengerMeanIntervalTicks:30,passengerWeightRange:[55,100],ron:`// Convention center: keynote ends, 200+ riders flood the lobby at once.
SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Convention Center",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby",        position: 0.0),
            StopConfig(id: StopId(1), name: "Exhibit Hall", position: 4.0),
            StopConfig(id: StopId(2), name: "Mezzanine",    position: 8.0),
            StopConfig(id: StopId(3), name: "Ballroom",     position: 12.0),
            StopConfig(id: StopId(4), name: "Keynote Hall", position: 16.0),
        ],
    ),
    // 5s door dwell + cars pre-spread across floors for the rush.
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car A",
            max_speed: 3.5, acceleration: 2.0, deceleration: 2.5,
            weight_capacity: 1500.0,
            starting_stop: StopId(0),
            door_open_ticks: 300, door_transition_ticks: 60,
        ),
        ElevatorConfig(
            id: 1, name: "Car B",
            max_speed: 3.5, acceleration: 2.0, deceleration: 2.5,
            weight_capacity: 1500.0,
            starting_stop: StopId(2),
            door_open_ticks: 300, door_transition_ticks: 60,
        ),
        ElevatorConfig(
            id: 2, name: "Car C",
            max_speed: 3.5, acceleration: 2.0, deceleration: 2.5,
            weight_capacity: 1500.0,
            starting_stop: StopId(3),
            door_open_ticks: 300, door_transition_ticks: 60,
        ),
        ElevatorConfig(
            id: 3, name: "Car D",
            max_speed: 3.5, acceleration: 2.0, deceleration: 2.5,
            weight_capacity: 1500.0,
            starting_stop: StopId(4),
            door_open_ticks: 300, door_transition_ticks: 60,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 30,
        weight_range: (55.0, 100.0),
    ),
)`},rt=19,zt=16,Pe=4,Mo=(1+rt)*Pe,Ee=1,Ie=41,Re=42,Fi=43;function Y(e){return Array.from({length:Fi},(t,n)=>e(n))}const ge=e=>e===Ee||e===Ie||e===Re,$i=[{name:"Morning rush",durationSec:90,ridersPerMin:40,originWeights:Y(e=>e===0?20:e===Ee?2:e===Ie?1.2:e===Re?.2:.1),destWeights:Y(e=>e===0?0:e===Ee?.3:e===Ie?.4:e===Re?.7:e===21?2:e>=38&&e<=40?.6:1)},{name:"Midday meetings",durationSec:90,ridersPerMin:18,originWeights:Y(e=>ge(e)?.5:1),destWeights:Y(e=>ge(e)?.5:1)},{name:"Lunch crowd",durationSec:75,ridersPerMin:22,originWeights:Y(e=>e===21?4:ge(e)?.25:1),destWeights:Y(e=>e===21?5:ge(e)?.25:1)},{name:"Evening commute",durationSec:90,ridersPerMin:36,originWeights:Y(e=>e===0||e===Ee||e===21?.3:e===Ie?.4:e===Re?1.2:1),destWeights:Y(e=>e===0?20:e===Ee?1:e===Ie?.6:e===Re?.2:.1)},{name:"Late night",durationSec:60,ridersPerMin:6,originWeights:Y(e=>ge(e)?1.5:.2),destWeights:Y(e=>ge(e)?1.5:.2)}];function Di(){const e=[];e.push('        StopConfig(id: StopId(1),  name: "Lobby",      position: 0.0),'),e.push('        StopConfig(id: StopId(0),  name: "B1",         position: -4.0),');for(let a=1;a<=rt;a++){const s=1+a,l=a*Pe;e.push(`        StopConfig(id: StopId(${s.toString().padStart(2," ")}), name: "Floor ${a}",    position: ${l.toFixed(1)}),`)}e.push(`        StopConfig(id: StopId(21), name: "Sky Lobby",  position: ${Mo.toFixed(1)}),`);for(let a=21;a<=20+zt;a++){const s=1+a,l=a*Pe;e.push(`        StopConfig(id: StopId(${s}), name: "Floor ${a}",   position: ${l.toFixed(1)}),`)}e.push('        StopConfig(id: StopId(38), name: "Floor 37",   position: 148.0),'),e.push('        StopConfig(id: StopId(39), name: "Floor 38",   position: 152.0),'),e.push('        StopConfig(id: StopId(40), name: "Penthouse",  position: 156.0),'),e.push('        StopConfig(id: StopId(41), name: "B2",         position: -8.0),'),e.push('        StopConfig(id: StopId(42), name: "B3",         position: -12.0),');const t=[1,...Array.from({length:rt},(a,s)=>2+s),21],n=[21,...Array.from({length:zt},(a,s)=>22+s)],o=[1,21,38,39,40],i=[1,0,41,42],r=a=>a.map(s=>`StopId(${s})`).join(", "),c=(a,s,l,u)=>`                ElevatorConfig(
                    id: ${a}, name: "${s}",
                    max_speed: 4.5, acceleration: 2.0, deceleration: 2.5,
                    weight_capacity: ${u.toFixed(1)},
                    starting_stop: StopId(${l}),
                    door_open_ticks: 240, door_transition_ticks: 60,
                    bypass_load_up_pct: Some(0.85), bypass_load_down_pct: Some(0.55),
                ),`;return`// 40-floor tower: transfer at the Sky Lobby; the Exec car alone reaches the penthouse.
SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Skyscraper",
        stops: [
${e.join(`
`)}
        ],
        // Four banks; topology graph plans transfers at the Sky Lobby.
        lines: Some([
            LineConfig(
                id: 0, name: "Low bank",
                serves: [${r(t)}],
                elevators: [
${c(0,"Low 1",1,1800)}
${c(1,"Low 2",21,1800)}
                ],
            ),
            LineConfig(
                id: 1, name: "High bank",
                serves: [${r(n)}],
                elevators: [
${c(2,"High 1",21,1800)}
${c(5,"High 2",37,1800)}
                ],
            ),
            LineConfig(
                id: 2, name: "Executive",
                serves: [${r(o)}],
                elevators: [
${c(3,"VIP",1,350)}
                ],
            ),
            LineConfig(
                id: 3, name: "Service",
                serves: [${r(i)}],
                elevators: [
${c(4,"Service",1,350)}
                ],
            ),
        ]),
        groups: Some([
            GroupConfig(id: 0, name: "Low", lines: [0], dispatch: Scan),
            GroupConfig(id: 1, name: "High", lines: [1], dispatch: Scan),
            GroupConfig(id: 2, name: "Executive", lines: [2], dispatch: Scan),
            // Sparse service traffic — park where the trip ends, don't cycle back.
            GroupConfig(id: 3, name: "Service", lines: [3], dispatch: Scan, reposition: Some(NearestIdle)),
        ]),
    ),
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 20,
        weight_range: (55.0, 100.0),
    ),
)`}const Oi=[{name:"Lobby",positionM:0},{name:"B1",positionM:-4},...Array.from({length:rt},(e,t)=>({name:`Floor ${t+1}`,positionM:(t+1)*Pe})),{name:"Sky Lobby",positionM:Mo},...Array.from({length:zt},(e,t)=>({name:`Floor ${21+t}`,positionM:(21+t)*Pe})),{name:"Floor 37",positionM:148},{name:"Floor 38",positionM:152},{name:"Penthouse",positionM:156},{name:"B2",positionM:-8},{name:"B3",positionM:-12}],Wi={id:"skyscraper-sky-lobby",label:"Skyscraper",configFilename:"skyscraper.ron",description:"40-floor tower with four elevator banks. Most cross-zone riders transfer at the sky lobby; the exec car is the only way up to the penthouse suites; a service elevator links the lobby to three basement levels (B1 loading dock, B2 parking, B3 utility plant).",defaultStrategy:"etd",phases:$i,seedSpawns:0,abandonAfterSec:240,featureHint:"Cross-zone riders transfer at the Sky Lobby (two-leg routes). The Executive car is the only way to the top 3 floors; the Service car is the only way down to B1 / B2 / B3.",buildingName:"Skyscraper",stops:Oi,defaultCars:6,elevatorDefaults:{maxSpeed:4.5,acceleration:2,deceleration:2.5,weightCapacity:1800,doorOpenTicks:240,doorTransitionTicks:60,bypassLoadUpPct:.85,bypassLoadDownPct:.55},tweakRanges:{...Ro,cars:{min:6,max:6,step:1}},passengerMeanIntervalTicks:20,passengerWeightRange:[55,100],ron:Di()},wn=1e5,kn=4e5,_n=35786e3,Hi=1e8,Ni=4;function Ue(e){return Array.from({length:Ni},(t,n)=>e(n))}const qi={id:"space-elevator",label:"Space elevator",configFilename:"space_elevator.ron",description:"A 35,786 km tether to geostationary orbit with platforms at the Karman line, LEO, and the GEO terminus. Three climbers move payload along a single cable; the counterweight beyond GEO holds the line taut.",defaultStrategy:"scan",defaultReposition:"spread",phases:[{name:"Outbound cargo",durationSec:480,ridersPerMin:6,originWeights:Ue(e=>e===0?6:1),destWeights:Ue(e=>e===0?0:e===1?2:e===2?3:4)},{name:"Inbound cargo",durationSec:360,ridersPerMin:5,originWeights:Ue(e=>e===0?0:e===1?1:e===2?3:5),destWeights:Ue(e=>e===0?6:1)}],seedSpawns:24,abandonAfterSec:1800,featureHint:"Three climbers share a single 35,786 km tether. Watch the trapezoidal motion play out at scale: long cruise at 3,600 km/h between Karman, LEO, and the geostationary platform.",buildingName:"Orbital Tether",stops:[{name:"Ground Station",positionM:0},{name:"Karman Line",positionM:wn},{name:"LEO Transfer",positionM:kn},{name:"GEO Platform",positionM:_n}],defaultCars:3,elevatorDefaults:{maxSpeed:1e3,acceleration:10,deceleration:10,weightCapacity:1e4,doorOpenTicks:300,doorTransitionTicks:60},tweakRanges:{cars:{min:1,max:3,step:1},maxSpeed:{min:250,max:2e3,step:250},weightCapacity:{min:2e3,max:2e4,step:2e3},doorCycleSec:{min:4,max:12,step:1}},passengerMeanIntervalTicks:1200,passengerWeightRange:[60,90],tether:{counterweightAltitudeM:Hi,showDayNight:!1},ron:`// Tether to GEO (35,786 km). Three climbers at 1,000 m/s; same engine, scaled up.
SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Orbital Tether",
        stops: [
            StopConfig(id: StopId(0), name: "Ground Station", position: 0.0),
            StopConfig(id: StopId(1), name: "Karman Line",    position: ${wn.toFixed(1)}),
            StopConfig(id: StopId(2), name: "LEO Transfer",   position: ${kn.toFixed(1)}),
            StopConfig(id: StopId(3), name: "GEO Platform",   position: ${_n.toFixed(1)}),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Climber A",
            max_speed: 1000.0, acceleration: 10.0, deceleration: 10.0,
            weight_capacity: 10000.0,
            starting_stop: StopId(0),
            door_open_ticks: 300, door_transition_ticks: 60,
        ),
        ElevatorConfig(
            id: 1, name: "Climber B",
            max_speed: 1000.0, acceleration: 10.0, deceleration: 10.0,
            weight_capacity: 10000.0,
            starting_stop: StopId(1),
            door_open_ticks: 300, door_transition_ticks: 60,
        ),
        ElevatorConfig(
            id: 2, name: "Climber C",
            max_speed: 1000.0, acceleration: 10.0, deceleration: 10.0,
            weight_capacity: 10000.0,
            starting_stop: StopId(2),
            door_open_ticks: 300, door_transition_ticks: 60,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 1200,
        weight_range: (60.0, 90.0),
    ),
)`},Gi=[{name:"Terminal",positionM:0},{name:"Concourse A",positionM:300},{name:"Concourse B",positionM:500},{name:"Concourse C",positionM:700},{name:"Concourse D",positionM:900},{name:"Concourse E",positionM:1100},{name:"Concourse F",positionM:1300},{name:"Terminal",positionM:0},{name:"Concourse F",positionM:200},{name:"Concourse E",positionM:400},{name:"Concourse D",positionM:600},{name:"Concourse C",positionM:800},{name:"Concourse B",positionM:1e3},{name:"Concourse A",positionM:1200}],Ui=7,Xi=1500,zi=[{name:"Morning departure rush",durationSec:90,ridersPerMin:30,originWeights:[8,1,1,1,1,1,1,8,1,1,1,1,1,1],destWeights:[0,1,1,1,1,1,1,0,1,1,1,1,1,1]},{name:"Midday operations",durationSec:75,ridersPerMin:14,originWeights:[1,1,1,1,1,1,1,1,1,1,1,1,1,1],destWeights:[1,1,1,1,1,1,1,1,1,1,1,1,1,1]},{name:"Evening arrival surge",durationSec:90,ridersPerMin:30,originWeights:[1,3,3,3,3,3,3,1,3,3,3,3,3,3],destWeights:[10,0,0,0,0,0,0,10,0,0,0,0,0,0]},{name:"Late night",durationSec:45,ridersPerMin:4,originWeights:[1,1,1,1,1,1,1,1,1,1,1,1,1,1],destWeights:[1,1,1,1,1,1,1,1,1,1,1,1,1,1]}],ji={id:"airport-apm",label:"Airport loop",configFilename:"airport_apm.ron",description:"Two counter-rotating loops connect the terminal to six concourses. Fixed-headway dispatch keeps trains on a predictable cadence; rider demand shifts from outbound (morning) to inbound (evening).",defaultStrategy:"scan",phases:zi,seedSpawns:0,abandonAfterSec:240,featureHint:"Watch the fixed-headway schedule keep both loops in lockstep, even as demand shifts from outbound (morning) to inbound (evening). Trains can't overtake — that's the loop_lines no-overtake guarantee.",buildingName:"Airport Loop",stops:Gi,defaultCars:4,elevatorDefaults:{maxSpeed:14,acceleration:1,deceleration:1,weightCapacity:9e3,doorOpenTicks:1500,doorTransitionTicks:180},tweakRanges:{cars:{min:4,max:4,step:1},maxSpeed:{min:8,max:20,step:1},weightCapacity:{min:4e3,max:2e4,step:1e3},doorCycleSec:{min:15,max:40,step:1}},passengerMeanIntervalTicks:60,passengerWeightRange:[55,100],airport:{outerStopCount:Ui,circumferenceM:Xi},ron:`// Counter-rotating loops to six concourses. No overtaking; fixed headway sets the cadence.
SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Airport Loop",
        // Each loop has its own Terminal + Concourse stops; inner positions mirror outer.
        stops: [
            StopConfig(id: StopId(0),  name: "Terminal",     position: 0.0),
            StopConfig(id: StopId(1),  name: "Concourse A",  position: 300.0),
            StopConfig(id: StopId(2),  name: "Concourse B",  position: 500.0),
            StopConfig(id: StopId(3),  name: "Concourse C",  position: 700.0),
            StopConfig(id: StopId(4),  name: "Concourse D",  position: 900.0),
            StopConfig(id: StopId(5),  name: "Concourse E",  position: 1100.0),
            StopConfig(id: StopId(6),  name: "Concourse F",  position: 1300.0),
            StopConfig(id: StopId(7),  name: "Terminal",     position: 0.0),
            StopConfig(id: StopId(8),  name: "Concourse F",  position: 200.0),
            StopConfig(id: StopId(9),  name: "Concourse E",  position: 400.0),
            StopConfig(id: StopId(10), name: "Concourse D",  position: 600.0),
            StopConfig(id: StopId(11), name: "Concourse C",  position: 800.0),
            StopConfig(id: StopId(12), name: "Concourse B",  position: 1000.0),
            StopConfig(id: StopId(13), name: "Concourse A",  position: 1200.0),
        ],
        lines: Some([
            // Outer loop: Terminal → A→B→C→D→E→F → Terminal. min_headway stops trains bunching.
            LineConfig(
                id: 1, name: "Outer Loop",
                kind: Some(Loop(circumference: 1500.0, min_headway: 200.0)),
                serves: [StopId(0), StopId(1), StopId(2), StopId(3), StopId(4), StopId(5), StopId(6)],
                position: None, orientation: Horizontal,
                elevators: [
                    ElevatorConfig(
                        id: 1, name: "Outer Train 1",
                        max_speed: 14.0, acceleration: 1.0, deceleration: 1.0,
                        weight_capacity: 9000.0,
                        starting_stop: StopId(0),
                        door_open_ticks: 1500, door_transition_ticks: 180,
                    ),
                    ElevatorConfig(
                        id: 2, name: "Outer Train 2",
                        max_speed: 14.0, acceleration: 1.0, deceleration: 1.0,
                        weight_capacity: 9000.0,
                        starting_stop: StopId(4),
                        door_open_ticks: 1500, door_transition_ticks: 180,
                    ),
                ],
            ),
            // Inner loop runs the same stops reversed so both directions are covered.
            LineConfig(
                id: 2, name: "Inner Loop",
                kind: Some(Loop(circumference: 1500.0, min_headway: 200.0)),
                serves: [StopId(7), StopId(8), StopId(9), StopId(10), StopId(11), StopId(12), StopId(13)],
                position: None, orientation: Horizontal,
                elevators: [
                    ElevatorConfig(
                        id: 3, name: "Inner Train 1",
                        max_speed: 14.0, acceleration: 1.0, deceleration: 1.0,
                        weight_capacity: 9000.0,
                        starting_stop: StopId(7),
                        door_open_ticks: 1500, door_transition_ticks: 180,
                    ),
                    ElevatorConfig(
                        id: 4, name: "Inner Train 2",
                        max_speed: 14.0, acceleration: 1.0, deceleration: 1.0,
                        weight_capacity: 9000.0,
                        starting_stop: StopId(10),
                        door_open_ticks: 1500, door_transition_ticks: 180,
                    ),
                ],
            ),
        ]),
        groups: Some([
            GroupConfig(id: 0, name: "Outer Service", lines: [1], dispatch: LoopSchedule),
            GroupConfig(id: 1, name: "Inner Service", lines: [2], dispatch: LoopSchedule),
        ]),
    ),
    elevators: [],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 60,
        weight_range: (55.0, 100.0),
    ),
)`},Le=[Wi,qi,ji,Bi];function U(e){const t=Le.find(o=>o.id===e);if(t)return t;const n=Le[0];if(n)return n;throw new Error(`unknown scenario "${e}" and empty registry`)}const xo={cars:"ec",maxSpeed:"ms",weightCapacity:"wc",doorCycleSec:"dc"},N={mode:"compare",questStage:"first-floor",scenario:"skyscraper-sky-lobby",strategyA:"scan",strategyB:"rsr",repositionA:"lobby",repositionB:"adaptive",compare:!0,seed:"otis",intensity:1,speed:2,overrides:{}},Vi=["scan","look","nearest","etd","destination","rsr"],Yi=["adaptive","predictive","lobby","spread","none"];function Cn(e,t){return e!==null&&Vi.includes(e)?e:t}function Tn(e,t){return e!==null&&Yi.includes(e)?e:t}const jt=new Set;function En(e){return jt.add(e),()=>jt.delete(e)}function X(e){const t=Ao(e);if(window.location.search!==t){window.history.replaceState(null,"",t);for(const n of jt)n(e)}}function Ki(e,t){return e==="compare"||e==="quest"?e:t}function Ao(e){const t=new URLSearchParams;e.mode!==N.mode&&t.set("m",e.mode),e.mode==="quest"&&e.questStage!==N.questStage&&t.set("qs",e.questStage),t.set("s",e.scenario),t.set("a",e.strategyA),t.set("b",e.strategyB);const n=U(e.scenario).defaultReposition,o=n??N.repositionA,i=n??N.repositionB;e.repositionA!==o&&t.set("pa",e.repositionA),e.repositionB!==i&&t.set("pb",e.repositionB),t.set("c",e.compare?"1":"0"),t.set("k",e.seed),t.set("i",String(e.intensity)),t.set("x",String(e.speed));for(const r of we){const c=e.overrides[r];c!==void 0&&Number.isFinite(c)&&t.set(xo[r],Ji(c))}return`?${t.toString()}`}function Qi(e){const t=new URLSearchParams(e),n={};for(const o of we){const i=t.get(xo[o]);if(i===null)continue;const r=Number(i);Number.isFinite(r)&&(n[o]=r)}return{mode:Ki(t.get("m"),N.mode),questStage:(t.get("qs")??"").trim()||N.questStage,scenario:t.get("s")??N.scenario,strategyA:Cn(t.get("a")??t.get("d"),N.strategyA),strategyB:Cn(t.get("b"),N.strategyB),repositionA:Tn(t.get("pa"),N.repositionA),repositionB:Tn(t.get("pb"),N.repositionB),compare:t.has("c")?t.get("c")==="1":N.compare,seed:(t.get("k")??"").trim()||N.seed,intensity:In(t.get("i"),N.intensity),speed:In(t.get("x"),N.speed),overrides:n}}function In(e,t){if(e===null)return t;const n=Number(e);return Number.isFinite(n)?n:t}function Ji(e){return Number.isInteger(e)?String(e):Number(e.toFixed(2)).toString()}function Po(e){let t=2166136261;const n=e.trim();for(let o=0;o<n.length;o++)t^=n.charCodeAt(o),t=Math.imul(t,16777619);return t>>>0}const Zi=["scan","look","nearest","etd","destination","rsr"],ye={scan:"SCAN",look:"LOOK",nearest:"NEAREST",etd:"ETD",destination:"DCS",rsr:"RSR"},Lo={scan:"Sweep end-to-end, reverse at each end.",look:"Sweep until last call, then reverse.",nearest:"Assign each call to the closest car.",etd:"Assign by estimated time-to-destination.",destination:"Riders enter destination at the lobby; the group optimises.",rsr:"ETD penalised by queue length."},er=["adaptive","predictive","lobby","spread","none"],Be={adaptive:"Adaptive",predictive:"Predictive",lobby:"Lobby",spread:"Spread",none:"Stay"},Bo={adaptive:"Switch by traffic mode; the default.",predictive:"Park near the most-active floor.",lobby:"Return idle cars to the lobby.",spread:"Fan idle cars across the shaft.",none:"Idle cars stay where they finished."},tr="scenario-card inline-flex items-center gap-1.5 px-2 py-1 border-b-2 border-b-transparent text-content-tertiary text-[12px] font-medium cursor-pointer transition-colors duration-fast select-none whitespace-nowrap hover:text-content aria-pressed:text-content aria-pressed:border-b-accent max-md:flex-none max-md:snap-start",nr="inline-flex items-center justify-center min-w-[15px] h-[15px] px-1 text-[9.5px] font-semibold text-content-disabled bg-surface border border-stroke rounded-sm tabular-nums max-md:hidden";function or(e){const t=document.createDocumentFragment();Le.forEach((i,r)=>{const c=ie("button",tr);c.type="button",c.dataset.scenarioId=i.id,c.setAttribute("aria-pressed","false"),c.title=i.description,c.append(ie("span","",i.label),ie("span",nr,String(r+1))),t.appendChild(c)}),e.scenarioCards.replaceChildren(t);const n=2,o=()=>{const i=e.scenarioCards.scrollLeft+e.scenarioCards.clientWidth>=e.scenarioCards.scrollWidth-n;e.scenarioCards.classList.toggle("is-at-end",i)};e.scenarioCards.addEventListener("scroll",o,{passive:!0}),o()}function Fo(e,t){for(const n of e.scenarioCards.children){const o=n;o.setAttribute("aria-pressed",o.dataset.scenarioId===t?"true":"false")}}async function $o(e,t,n,o,i){const r=U(n);r.airport!==void 0&&(e.permalink={...e.permalink,compare:!1});const a=e.permalink.compare?e.permalink.strategyA:r.defaultStrategy,s=r.defaultReposition!==void 0&&!e.permalink.compare?r.defaultReposition:e.permalink.repositionA;e.permalink={...e.permalink,scenario:r.id,strategyA:a,repositionA:s,overrides:{}},X(e.permalink),i.renderPaneStrategyInfo(t.paneA,a),i.renderPaneRepositionInfo(t.paneA,s),i.refreshStrategyPopovers(),Fo(t,r.id),await o(),i.renderTweakPanel(),i.applyGating(r),G(t.toast,`${r.label} · ${ye[a]}`)}function ir(e){const t=U(e.scenario);e.scenario=t.id}const rr=["layout","scenario-picker","scenario-config","controls-bar","cabin-legend"],sr=["quest-pane"];function ar(e){const t=e==="quest";for(const n of rr){const o=document.getElementById(n);o&&o.classList.toggle("hidden",t)}for(const n of sr){const o=document.getElementById(n);o&&(o.classList.toggle("hidden",!t),o.classList.toggle("flex",t))}}function cr(e){const t=document.getElementById("mode-toggle");if(!t)return;const n=t.querySelectorAll("button[data-mode]");for(const o of n){const i=o.dataset.mode===e;o.dataset.active=String(i),o.setAttribute("aria-pressed",String(i))}t.addEventListener("click",o=>{const i=o.target;if(!(i instanceof HTMLElement))return;const r=i.closest("button[data-mode]");if(!r)return;const c=r.dataset.mode;if(c!=="compare"&&c!=="quest"||c===e)return;const a=new URL(window.location.href);c==="compare"?(a.searchParams.delete("m"),a.searchParams.delete("qs")):a.searchParams.set("m",c),window.location.assign(a.toString())})}const Rn=/(\/\/[^\n]*)|("(?:[^"\\]|\\.)*")|(-?\d+(?:\.\d+)?)|([A-Z][A-Za-z0-9_]*)|([a-z_][A-Za-z0-9_]*)(?=\s*:)|([A-Za-z_][A-Za-z0-9_]*)/g;function lr(e){const t=[];let n=0;Rn.lastIndex=0;let o;for(;(o=Rn.exec(e))!==null;)o.index>n&&t.push({cls:"",text:e.slice(n,o.index)}),o[1]!==void 0?t.push({cls:"ron-c",text:o[1]}):o[2]!==void 0?t.push({cls:"ron-s",text:o[2]}):o[3]!==void 0?t.push({cls:"ron-n",text:o[3]}):o[4]!==void 0?t.push({cls:"ron-t",text:o[4]}):o[5]!==void 0?t.push({cls:"ron-k",text:o[5]}):o[6]!==void 0&&t.push({cls:"",text:o[6]}),n=o.index+o[0].length;return n<e.length&&t.push({cls:"",text:e.slice(n)}),t}function dr(e,t){const n=document.createElement("div");n.className="ron-row";const o=document.createElement("span");o.className="ron-ln",o.textContent=String(t),n.appendChild(o);const i=document.createElement("span");i.className="ron-code";const r=lr(e);if(r.length===0)i.textContent=" ";else for(const c of r)if(c.cls){const a=document.createElement("span");a.className=c.cls,a.textContent=c.text,i.appendChild(a)}else i.appendChild(document.createTextNode(c.text));return n.appendChild(i),n}function pr(e){const t=document.createDocumentFragment(),n=e.split(`
`);for(let o=0;o<n.length;o++)t.appendChild(dr(n[o]??"",o+1));return t}function Xe(e){const t=document.getElementById(e);if(!t)throw new Error(`missing element #${e} (scenario-config)`);return t}const ur="(min-width: 768px)";function fr(e){const t=Xe("scenario-config-details"),n=Xe("scenario-config-filename"),o=Xe("scenario-config-code"),i=Xe("scenario-config-copy");t.open=window.matchMedia(ur).matches;let r="",c="";return i.addEventListener("click",a=>{if(a.preventDefault(),a.stopPropagation(),!c)return;const s=navigator.clipboard;if(!s){G(e,"Copy failed");return}s.writeText(c).then(()=>{G(e,"Config copied")}).catch(()=>{G(e,"Copy failed")})}),a=>{if(a===r)return;const s=U(a);r=a,c=s.ron,n.textContent=s.configFilename,o.replaceChildren(pr(s.ron))}}let Et=null;async function Do(){if(!Et){const e=new URL("pkg/elevator_wasm.js",document.baseURI).href,t=new URL("pkg/elevator_wasm_bg.wasm",document.baseURI).href;Et=import(e).then(async n=>(await n.default(t),n))}return Et}class cn{#e;#o;constructor(t){this.#e=t,this.#o=t.dt()}static async create(t,n,o){const i=await Do();return new cn(new i.WasmSim(t,n,o))}step(t){this.#e.stepMany(t)}drainEvents(){return this.#e.drainEvents()}get dt(){return this.#o}tick(){return Number(this.#e.currentTick())}strategyName(){return this.#e.strategyName()}trafficMode(){return this.#e.trafficMode()}setStrategy(t){return this.#e.setStrategy(t)}spawnRider(t,n,o,i){return this.#e.spawnRider(t,n,o,i)}setTrafficRate(t){this.#e.setTrafficRate(t)}trafficRate(){return this.#e.trafficRate()}snapshot(){return this.#e.snapshot()}metrics(){return this.#e.metrics()}waitingCountAt(t){return this.#e.waitingCountAt(t)}applyPhysicsLive(t){try{return this.#e.setMaxSpeedAll(t.maxSpeed),this.#e.setWeightCapacityAll(t.weightCapacityKg),this.#e.setDoorOpenTicksAll(t.doorOpenTicks),this.#e.setDoorTransitionTicksAll(t.doorTransitionTicks),!0}catch{return!1}}dispose(){this.#e.free()}}class Oo{#e;#o=0;#t=[];#d=[];#i=0;#a=0;#r=0;#p=1;#n=0;constructor(t){this.#e=hr(BigInt(t>>>0))}setPhases(t){this.#t=t,this.#d=[],this.#i=0;let n=0;for(const o of t)this.#i+=o.durationSec,this.#d.push(this.#i),o.ridersPerMin>n&&(n=o.ridersPerMin);this.#a=n,this.#r=0,this.#o=0}setIntensity(t){this.#p=Math.max(0,t)}setPatienceTicks(t){this.#n=Math.max(0,Math.floor(t))}drainSpawns(t,n){if(this.#t.length===0)return[];const o=t.stops.filter(c=>c.stop_id!==4294967295);if(o.length<2)return[];if(this.#i<=0)return[];const i=[];let r=Math.max(0,n);for(;r>0;){const c=this.currentPhaseIndex(),a=this.#t[c],s=this.#d[c];if(!a||s===void 0)break;const l=s-this.#r,u=Math.min(r,l);for(this.#o+=a.ridersPerMin*this.#p/60*u;this.#o>=1;)this.#o-=1,i.push(this.#s(o,a));this.#r=r<l?this.#r+u:s,this.#r>=this.#i&&(this.#r=0),r-=u}return i}currentPhaseIndex(){if(this.#t.length===0)return 0;const t=this.#d.findIndex(n=>this.#r<n);return t<0?this.#t.length-1:t}currentPhaseLabel(){return this.#t[this.currentPhaseIndex()]?.name??""}currentPhaseRatio(){if(this.#t.length===0)return 0;const t=this.#t[this.currentPhaseIndex()];return t&&this.#a>0?t.ridersPerMin/this.#a:0}phaseProgress(){return this.#i<=0?0:Math.min(1,this.#r/this.#i)}progressInPhase(){if(this.#t.length===0)return 0;let t=this.#r;for(const n of this.#t){const o=n.durationSec;if(t<o)return o>0?Math.min(1,t/o):0;t-=o}return 1}phases(){return this.#t}#s(t,n){const o=this.#c(t.length,n.originWeights);let i=this.#c(t.length,n.destWeights);i===o&&(i=(i+1)%t.length);const r=t[o],c=t[i];if(!r||!c)throw new Error("stop index out of bounds");const a=50+this.#b()*50;return{originStopId:r.stop_id,destStopId:c.stop_id,weight:a,...this.#n>0?{patienceTicks:this.#n}:{}}}#c(t,n){if(!n||n.length!==t)return this.#u(t);let o=0;for(const r of n)o+=Math.max(0,r);if(o<=0)return this.#u(t);let i=this.#b()*o;for(const[r,c]of n.entries())if(i-=Math.max(0,c),i<0)return r;return t-1}#l(){let t=this.#e=this.#e+0x9e3779b97f4a7c15n&0xffffffffffffffffn;return t=(t^t>>30n)*0xbf58476d1ce4e5b9n&0xffffffffffffffffn,t=(t^t>>27n)*0x94d049bb133111ebn&0xffffffffffffffffn,t^t>>31n}#u(t){return Number(this.#l()%BigInt(t))}#b(){return Number(this.#l()>>11n)/2**53}}function hr(e){let t=e+0x9e3779b97f4a7c15n&0xffffffffffffffffn;return t=(t^t>>30n)*0xbf58476d1ce4e5b9n&0xffffffffffffffffn,t=(t^t>>27n)*0x94d049bb133111ebn&0xffffffffffffffffn,t^t>>31n}function dt(e){return{nx:Math.sin(e.tangent),ny:-Math.cos(e.tangent)}}function Wo(e,t){const{nx:n,ny:o}=dt(e);return{x:e.x-n*t,y:e.y-o*t,tangent:e.tangent}}function Fe(e,t){const{cx:n,cy:o,w:i,h:r,r:c}=t,a=n-i/2,s=o-r/2,l=n+i/2,u=o+r/2;e.beginPath(),e.moveTo(a+c,s),e.lineTo(l-c,s),e.arcTo(l,s,l,s+c,c),e.lineTo(l,u-c),e.arcTo(l,u,l-c,u,c),e.lineTo(a+c,u),e.arcTo(a,u,a,u-c,c),e.lineTo(a,s+c),e.arcTo(a,s,a+c,s,c),e.closePath()}function Ho(e,t,n,o,i,r,c,a){return!(e+n<=i||i+c<=e||t+o<=r||r+a<=t)}const gr=12;function mr(e,t,n,o,i){if(!i(e))return{x:e.x,y:e.y};for(let r=0;r<gr;r++){const a=(r%2===0?1:-1)*n*(Math.floor(r/2)+1),s=e.x+Math.cos(t)*a,l=e.y+Math.sin(t)*a,u={...e,x:Math.max(4,Math.min(o.w-e.w-4,s)),y:Math.max(4,Math.min(o.h-e.h-4,l))};if(!i(u))return{x:u.x,y:u.y}}return{x:e.x,y:e.y}}const pt={idle:"#6b6b75",moving:"#f59e0b",repositioning:"#a78bfa","door-opening":"#fbbf24",loading:"#7dd3fc","door-closing":"#fbbf24",stopped:"#8b8c92",unknown:"#6b6b75"},br="#2a2a35",vr="#a1a1aa",z='"Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',yr=["rgba(8, 10, 14, 0.55)","rgba(8, 10, 14, 0.55)","rgba(58, 34, 4, 0.55)","rgba(6, 30, 42, 0.55)"],Sr=["#3a3a45","#3a3a45","#8a5a1a","#2d5f70"],wr="rgba(8, 10, 14, 0.55)",kr="#3a3a45",_r=[1,1,.5,.42],Cr=["LOW","HIGH","VIP","SERVICE"],Tr="#e6c56b",Er="#9bd4c4",Ir=["#a1a1aa","#a1a1aa","#d8a24a","#7cbdd8"],Rr="#a1a1aa",Mr="#4a4a55",xr="#f59e0b",No="#7dd3fc",qo="#fda4af",It="#fafafa",Go="#8b8c92",Uo="rgba(250, 250, 250, 0.95)",Ar=700,Vt=3,Pr=.05;function Mn(e){return e<12e3?"troposphere":e<5e4?"stratosphere":e<8e4?"mesosphere":e<7e5?"thermosphere":e>=354e5&&e<=362e5?"geostationary":"exosphere"}function Lr(e){const t=[];for(let n=3;n<=8;n++){const o=10**n;if(o>e)break;t.push({altitudeM:o,label:ut(o)})}return t}function ut(e){if(e<1e3)return`${Math.round(e)} m`;const t=e/1e3;return t<10?`${t.toFixed(1)} km`:t<1e3?`${t.toFixed(0)} km`:`${t.toLocaleString("en-US",{maximumFractionDigits:0})} km`}function Xo(e){const t=Math.abs(e);return t<1?`${t.toFixed(2)} m/s`:t<100?`${t.toFixed(0)} m/s`:`${(t*3.6).toFixed(0)} km/h`}function xn(e,t,n){const o=Math.abs(e);if(o<.5)return"idle";const i=o-Math.abs(t);return o>=n*.95&&Math.abs(i)<n*.005?"cruise":i>0?"accel":i<0?"decel":"cruise"}function zo(e){if(!Number.isFinite(e)||e<=0)return"—";if(e<60)return`${Math.round(e)} s`;if(e<3600){const o=Math.floor(e/60),i=Math.round(e%60);return i===0?`${o}m`:`${o}m ${i}s`}const t=Math.floor(e/3600),n=Math.round(e%3600/60);return n===0?`${t}h`:`${t}h ${n}m`}function jo(e,t,n,o,i,r){const c=Math.abs(t-e);if(c<.001)return 0;const a=Math.abs(n);if(a*a/(2*r)>=c)return a>0?a/r:0;const l=Math.max(0,(o-a)/i),u=a*l+.5*i*l*l,p=o/r,d=o*o/(2*r);if(u+d>=c){const g=(2*i*r*c+r*a*a)/(i+r),m=Math.sqrt(Math.max(g,a*a));return(m-a)/i+m/r}const f=c-u-d;return l+f/Math.max(o,.001)+p}class Br{hoveredCarId;trainAnchors=new Map;setHovered(t){this.hoveredCarId=t}pick(t,n,o){let i,r=o*o;for(const[c,a]of this.trainAnchors){const s=a.x-t,l=a.y-n,u=s*s+l*l;u<r&&(r=u,i=c)}return i}}const Fr="rgba(20, 22, 30, 0.78)",$r="rgba(255, 255, 255, 0.08)",Dr="#fafafa",Or="#a1a1aa",Wr=new Set(["loading","door-opening","door-closing"]);function Vo(e){return Wr.has(e.phase)}function Hr(e){const t=Math.abs(e)*3.6;return t<.5?"0 km/h":`${Math.round(t)} km/h`}function An(e,t,n){for(let o=0;o<t.length;o++){if(o===n)continue;const i=t[o];if(i&&Ho(e.x,e.y,e.w,e.h,i.bx,i.by,i.bubbleW,i.bubbleH))return!0}return!1}function Nr(e,t){for(const n of t)if(Ho(e.x,e.y,e.w,e.h,n.x,n.y,n.w,n.h))return!0;return!1}function qr(e,t){const n=Vo(e.car)?"@":"→",o=e.nextStop?.name??"—",i=Hr(e.car.v);let r="—";if(e.nextStop&&Number.isFinite(e.remainingM)){const c=jo(0,e.remainingM,Math.abs(e.car.v),t.maxSpeed,t.acceleration,t.deceleration);r=zo(c)}return{head:`${n} ${o}`,tail:`${i}  ${r}`}}function Gr(e,t,n,o,i,r,c,a,s,l){l.trainAnchors.clear();for(const h of t)l.trainAnchors.set(h.car.id,{x:h.anchor.x,y:h.anchor.y});if(t.length===0||Math.min(n,o)<340)return;const u=t.filter(h=>Vo(h.car)||h.car.id===l.hoveredCarId);if(u.length===0)return;const p=c?11:10,d=8,f=4,g=[];e.font=`600 ${p}px ${z}`;const m=e.measureText("  ").width;for(const h of u){const{head:y,tail:k}=qr(h,r),b=e.measureText(y).width+(k?m+e.measureText(k).width:0)+d*2,S=p+f*2,{nx:E,ny:C}=dt(h.anchor),_=h.isInner?-1:1,R=a+14,v=h.anchor.x+E*_*R,I=h.anchor.y+C*_*R,M=Math.max(4,Math.min(n-b-4,v-b/2)),x=Math.max(4,Math.min(o-S-4,I-S/2));g.push({placement:h,head:y,tail:k,bx:M,by:x,bubbleW:b,bubbleH:S})}for(let h=0;h<g.length;h++){const y=g[h];if(!y)continue;const k={w:y.bubbleW,h:y.bubbleH},w=mr({x:y.bx,y:y.by,...k},y.placement.anchor.tangent,y.bubbleH*.5+8,{w:n,h:o},b=>An(b,g,h)||Nr(b,s));if(y.bx=w.x,y.by=w.y,An({...w,...k},g,h)&&i.w>y.bubbleW+8&&i.h>y.bubbleH+8){const b=g.slice(0,h).filter(_=>_.bx>=i.x&&_.bx+_.bubbleW<=i.x+i.w&&_.by>=i.y&&_.by+_.bubbleH<=i.y+i.h),S=y.bubbleH+4,E=Math.max(1,Math.floor((i.h-y.bubbleH)/S)+1),C=Math.min(b.length,E-1);y.bx=i.x+(i.w-y.bubbleW)/2,y.by=i.y+C*S}}e.textBaseline="middle",e.textAlign="left",e.font=`600 ${p}px ${z}`;for(const h of g){const y={cx:h.bx+h.bubbleW/2,cy:h.by+h.bubbleH/2,w:h.bubbleW,h:h.bubbleH,r:4};e.fillStyle=Fr,Fe(e,y),e.fill(),e.strokeStyle=$r,e.lineWidth=1,Fe(e,y),e.stroke();const k=h.by+h.bubbleH/2;if(e.fillStyle=Dr,e.fillText(h.head,h.bx+d,k),h.tail){const w=h.bx+d+e.measureText(h.head).width+m;e.fillStyle=Or,e.fillText(h.tail,w,k)}}}const Ur="rgba(125, 211, 252, 0.45)",Xr="rgba(253, 164, 175, 0.4)",zr="#7dd3fc",jr="#fda4af",Vr="rgba(125, 211, 252, 0.9)",Yr="rgba(253, 164, 175, 0.9)",Kr="#a1a1aa",Pn="rgba(212, 212, 216, 0.55)",Qr=480,J=4,ze=4,Yt=4;function Jr(e,t,n,o,i,r,c,a,s){e.save();const l=Math.min(n,o),u=l>=Qr,p=u?95:32,d=44,f=Math.min(n*.92,Math.max(160,n-p*2)),g=Math.min(Math.max(120,o-d*2),n*.5),m=Math.min(f,g)*.32,h=Math.max(14,l*.025),y=Math.max(1.5,l*.005),k={cx:n/2,cy:o/2,w:f,h:g,r:m,color:Ur,thickness:y},w={cx:n/2,cy:o/2,w:f-h*2,h:g-h*2,r:Math.max(0,m-h),color:Xr,thickness:y};Ln(e,k),Ln(e,w);const b=t.stops.slice(0,i.outerStopCount),S=t.stops.slice(i.outerStopCount),E=[...new Set(t.cars.map(F=>F.line))].sort((F,V)=>F-V),C=E[0],_=E[1],R=[],v=[];for(const F of t.cars)F.line===C?R.push(F):F.line===_&&v.push(F);const I=Zr(e,b,S,k,h,i,u),M=ts(k),x=M/J*.7,B=M/J,$=Math.max(9,y*2.8),O=Fn(e,R,b,k,0,i,x,$,B,!1,zr),L=Fn(e,v,S,k,h,i,x,$,B,!0,jr),W={x:w.cx-w.w/2+w.r+6,y:w.cy-w.h/2+w.r+6,w:Math.max(0,w.w-2*(w.r+6)),h:Math.max(0,w.h-2*(w.r+6))};Gr(e,[...O,...L],n,o,W,a,u,$,I,s),e.restore()}function ln(e){return 2*Math.max(0,e.w-2*e.r)+2*Math.max(0,e.h-2*e.r)+2*Math.PI*e.r}function Yo(e,t){const n=(t%1+1)%1,o=ln(e);let i=n*o;const r=e.w,c=e.h,a=e.r,s=Math.max(0,r-2*a),l=Math.max(0,c-2*a),u=Math.PI*a/2,p=e.cx-r/2,d=e.cx+r/2,f=e.cy-c/2,g=e.cy+c/2;if(i<s)return{x:p+a+i,y:f,tangent:0};if(i-=s,i<u){const h=-Math.PI/2+i/u*(Math.PI/2);return{x:d-a+Math.cos(h)*a,y:f+a+Math.sin(h)*a,tangent:h+Math.PI/2}}if(i-=u,i<l)return{x:d,y:f+a+i,tangent:Math.PI/2};if(i-=l,i<u){const h=0+i/u*(Math.PI/2);return{x:d-a+Math.cos(h)*a,y:g-a+Math.sin(h)*a,tangent:h+Math.PI/2}}if(i-=u,i<s)return{x:d-a-i,y:g,tangent:Math.PI};if(i-=s,i<u){const h=Math.PI/2+i/u*(Math.PI/2);return{x:p+a+Math.cos(h)*a,y:g-a+Math.sin(h)*a,tangent:h+Math.PI/2}}if(i-=u,i<l)return{x:p,y:g-a-i,tangent:-Math.PI/2};if(i-=l,u<=0)return{x:p+a,y:f,tangent:0};const m=Math.PI+i/u*(Math.PI/2);return{x:p+a+Math.cos(m)*a,y:f+a+Math.sin(m)*a,tangent:m+Math.PI/2}}function Ln(e,t){Fe(e,t),e.strokeStyle=t.color,e.lineWidth=t.thickness,e.lineCap="butt",e.lineJoin="round",e.stroke()}function Zr(e,t,n,o,i,r,c){const a=Math.max(5,i*.12),s=11,l=[];e.strokeStyle=Pn,e.lineWidth=Math.max(1.4,o.thickness*1.1),e.lineCap="round";const u=Math.min(t.length,n.length);for(let p=0;p<u;p++){const d=t[p],f=n[p];if(!d||!f)continue;const g=d.y/r.circumferenceM,m=Yo(o,g),h=Wo(m,i);e.beginPath(),e.moveTo(m.x,m.y),e.lineTo(h.x,h.y),e.stroke();const y=Math.max(1.8,a*.22),k=y*2.4,w=a+y*1.6+k*(Yt-1)+y,{nx:b,ny:S}=dt(m),E=w+s*.8+4,C=m.x+b*E,_=m.y+S*E;e.font=`500 ${s}px ${z}`,e.fillStyle=Kr,e.textAlign="center",e.textBaseline="middle";const R=c?d.name:es(d.name),v=e.measureText(R).width;e.fillText(R,C,_);const I=3;l.push({x:C-v/2-I,y:_-s/2-I,w:v+I*2,h:s+I*2}),Bn(e,m,d.waiting,"outward",Vr,a),Bn(e,h,f.waiting,"inward",Yr,a),e.strokeStyle=Pn,e.lineWidth=Math.max(1.4,o.thickness*1.1),e.lineCap="round"}return l}function es(e){return e==="Plane Train"?"P":e==="Terminal"?"T":e.startsWith("Concourse ")?e.slice(10,11).toUpperCase():e.slice(0,1).toUpperCase()}function Bn(e,t,n,o,i,r){if(n<=0)return;const{nx:c,ny:a}=dt(t),s=o==="outward"?1:-1,l=c*s,u=a*s,p=Math.cos(t.tangent),d=Math.sin(t.tangent),f=Math.max(1.8,r*.22),g=f*2.4,m=r+f*1.6,h=ze*Yt,y=Math.max(0,n-h),k=Math.min(n,h);e.fillStyle=i;for(let w=0;w<k;w++){const b=Math.floor(w/ze),E=w%ze-(ze-1)/2,C=m+g*b,_=t.x+l*C+p*(E*g),R=t.y+u*C+d*(E*g);e.beginPath(),e.arc(_,R,f,0,Math.PI*2),e.fill()}if(y>0){const w=m+g*(Yt-1),b=t.x+l*(w+g*1.4),S=t.y+u*(w+g*1.4);e.font=`600 ${Math.round(f*4)}px sans-serif`,e.textAlign="center",e.textBaseline="middle",e.fillText(`+${y}`,b,S)}}function ts(e){const t=ln(e);return Math.min(110,t*.075)}function ns(e){const t=new Array(J).fill(0),n=Math.floor(e/J),o=e-n*J;for(let i=0;i<J;i++)t[i]=n+(i<o?1:0);return t}function Fn(e,t,n,o,i,r,c,a,s,l,u){if(t.length===0)return[];const p=ln(o),d=m=>{const h=Yo(o,m);return i>0?Wo(h,i):h},f=[],g=J*s/2;for(const m of t){const h=m.y/r.circumferenceM,y=ns(m.riders),k=l?-1:1,b=(l?1-h:h)+k*g/p,S=[];for(let v=0;v<J;v++){const I=-k*(v*s+s/2),M=((b+I/p)%1+1)%1;S.push(d(M))}for(let v=0;v<J;v++){const I=S[v];if(!I)continue;const M=y[v]??0;is(e,I,c,a,u,M,v===0,k)}const E=((b+-k*s/2/p)%1+1)%1,C=d(E),_=os(m,n,r.circumferenceM),R=_?(_.y-m.y+r.circumferenceM)%r.circumferenceM:1/0;f.push({car:m,anchor:C,nextStop:_,remainingM:R,isInner:l})}return f}function os(e,t,n){let o,i=1/0;for(const r of t){const c=(r.y-e.y+n)%n;c<=.001||c<i&&(i=c,o=r)}return o}function is(e,t,n,o,i,r,c,a){e.save(),e.translate(t.x,t.y),e.rotate(t.tangent);const s=n/2,l=o/2,u=Math.min(n,o)*.25,p={cx:0,cy:0,w:n,h:o,r:u};if(Fe(e,p),e.fillStyle=i,e.fill(),c){Fe(e,p),e.fillStyle="rgba(255, 255, 255, 0.55)",e.fill();const d=a*(s-u*.4),f=a*(s-u*.4-l*.95);e.strokeStyle="rgba(255, 255, 255, 0.95)",e.lineWidth=Math.max(1.2,l*.32),e.lineCap="round",e.lineJoin="round",e.beginPath(),e.moveTo(f,-l*.55),e.lineTo(d,0),e.lineTo(f,l*.55),e.stroke()}r>0&&rs(e,n,o,r),e.restore()}function rs(e,t,n,o){const i=Math.max(1.5,t*.1),r=Math.max(1,n*.18),c=Math.max(1,t-i*2),a=Math.max(1,n-r*2),s=o>8?3:2,l=Math.max(1,Math.ceil(o/s)),u=c/l,p=a/s,d=Math.max(.7,Math.min(u,p)*.36);e.fillStyle="rgba(20, 22, 30, 0.85)";let f=0;for(let g=0;g<s&&f<o;g++)for(let m=0;m<l&&f<o;m++){const h=-t/2+i+u*(m+.5),y=-n/2+r+p*(g+.5);e.beginPath(),e.arc(h,y,d,0,Math.PI*2),e.fill(),f++}}const $n=["standard","briefcase","bag","short","tall"];function Z(e,t){let n=(e^2654435769)>>>0;return n=Math.imul(n^t,2246822507)>>>0,n=(n^n>>>13)>>>0,n=Math.imul(n,3266489909)>>>0,$n[n%$n.length]??"standard"}function ss(e,t){switch(e){case"short":{const n=t*.82;return{headR:n,shoulderW:n*2.3,waistW:n*1.6,footW:n*1.9,bodyH:n*5.2,neckGap:n*.2}}case"tall":return{headR:t*1.05,shoulderW:t*2.2,waistW:t*1.5,footW:t*1.9,bodyH:t*7.5,neckGap:t*.2};case"standard":case"briefcase":case"bag":default:return{headR:t,shoulderW:t*2.5,waistW:t*1.7,footW:t*2,bodyH:t*6,neckGap:t*.2}}}function dn(e,t,n,o,i,r="standard"){const c=ss(r,o),s=n-.5,l=s-c.bodyH,u=l-c.neckGap-c.headR,p=c.bodyH*.08,d=s-c.headR*.8;if(e.fillStyle=i,e.beginPath(),e.moveTo(t-c.shoulderW/2,l+p),e.lineTo(t-c.shoulderW/2+p,l),e.lineTo(t+c.shoulderW/2-p,l),e.lineTo(t+c.shoulderW/2,l+p),e.lineTo(t+c.waistW/2,d),e.lineTo(t+c.footW/2,s),e.lineTo(t-c.footW/2,s),e.lineTo(t-c.waistW/2,d),e.closePath(),e.fill(),e.beginPath(),e.arc(t,u,c.headR,0,Math.PI*2),e.fill(),r==="briefcase"){const f=Math.max(1.6,c.headR*.9),g=t+c.waistW/2+f*.1,m=s-f-.5;e.fillRect(g,m,f,f);const h=f*.55;e.fillRect(g+(f-h)/2,m-1,h,1)}else if(r==="bag"){const f=Math.max(1.3,c.headR*.9),g=t-c.shoulderW/2-f*.35,m=l+c.bodyH*.35;e.beginPath(),e.arc(g,m,f,0,Math.PI*2),e.fill(),e.strokeStyle=i,e.lineWidth=.8,e.beginPath(),e.moveTo(g+f*.2,m-f*.8),e.lineTo(t+c.shoulderW/2-p,l+.5),e.stroke()}else if(r==="tall"){const f=c.headR*2.1,g=Math.max(1,c.headR*.45);e.fillRect(t-f/2,u-c.headR-g+.4,f,g)}}function as(e,t,n,o,i,r,c,a,s){const u=Math.max(1,Math.floor((i-14)/a.figureStride)),p=Math.min(r,u),d=-2;for(let f=0;f<p;f++){const g=t+d+o*f*a.figureStride,m=f+0,h=Z(s,m);dn(e,g,n,a.figureHeadR,c,h)}if(r>p){e.fillStyle=Go,e.font=`${a.fontSmall.toFixed(0)}px ui-sans-serif, system-ui, sans-serif`,e.textAlign="right",e.textBaseline="alphabetic";const f=t+d+o*p*a.figureStride;e.fillText(`+${r-p}`,f,n-1)}}function se(e,t,n,o,i,r){const c=Math.min(r,o/2,i/2);if(e.beginPath(),typeof e.roundRect=="function"){e.roundRect(t,n,o,i,c);return}e.moveTo(t+c,n),e.lineTo(t+o-c,n),e.quadraticCurveTo(t+o,n,t+o,n+c),e.lineTo(t+o,n+i-c),e.quadraticCurveTo(t+o,n+i,t+o-c,n+i),e.lineTo(t+c,n+i),e.quadraticCurveTo(t,n+i,t,n+i-c),e.lineTo(t,n+c),e.quadraticCurveTo(t,n,t+c,n),e.closePath()}function Ko(e,t,n){if(e.measureText(t).width<=n)return t;const o="…";let i=0,r=t.length;for(;i<r;){const c=i+r+1>>1;e.measureText(t.slice(0,c)+o).width<=n?i=c:r=c-1}return i===0?o:t.slice(0,i)+o}function cs(e,t){for(const n of t){const o=n.width/2;e.fillStyle=n.fill,e.fillRect(n.cx-o,n.top,n.width,n.bottom-n.top)}e.lineWidth=1;for(const n of t){const o=n.width/2;e.strokeStyle=n.frame;const i=n.cx-o+.5,r=n.cx+o-.5;e.beginPath(),e.moveTo(i,n.top),e.lineTo(i,n.bottom),e.moveTo(r,n.top),e.lineTo(r,n.bottom),e.stroke()}}function ls(e,t,n){if(t.length===0)return;e.font=`600 ${n.fontSmall.toFixed(0)}px ${z}`,e.textBaseline="alphabetic",e.textAlign="center";const o=n.padTop-n.fontSmall*.5-2,i=o-n.fontSmall*.5-1,r=o+n.fontSmall*.5+1,c=Math.max(n.fontSmall+.5,i);for(const a of t){const s=a.top-3,l=s>i&&s-n.fontSmall<r;e.fillStyle=a.color,e.fillText(a.text,a.cx,l?c:s)}}function ds(e,t,n,o,i,r,c,a,s){e.font=`500 ${o.fontMain.toFixed(0)}px ${z}`,e.textBaseline="middle";const l=o.padX,u=o.padX+o.labelW,p=r-o.padX,d=o.shaftInnerW/2,f=Math.min(o.shaftInnerW*1.8,(p-u)/2);for(let g=0;g<t.length;g++){const m=t[g];if(m===void 0)continue;const h=n(m.y),y=t[g+1],k=y!==void 0?n(y.y):a;if(e.strokeStyle=br,e.lineWidth=s?2:1,e.beginPath(),s)for(const b of i)e.moveTo(b-f,h+.5),e.lineTo(b+f,h+.5);else{let b=u;for(const S of i){const E=S-d,C=S+d;E>b&&(e.moveTo(b,h+.5),e.lineTo(E,h+.5)),b=C}b<p&&(e.moveTo(b,h+.5),e.lineTo(p,h+.5))}e.stroke();for(let b=0;b<i.length;b++){const S=i[b];if(S===void 0)continue;const E=c.has(b,m.entity_id);e.strokeStyle=E?xr:Mr,e.lineWidth=E?1.4:1,e.beginPath(),e.moveTo(S-d-2,h+.5),e.lineTo(S-d,h+.5),e.moveTo(S+d,h+.5),e.lineTo(S+d+2,h+.5),e.stroke()}const w=s?h:(h+k)/2;e.fillStyle=vr,e.textAlign="right",e.fillText(Ko(e,m.name,o.labelW-4),l+o.labelW-4,w)}}function ps(e,t,n,o,i,r){for(const c of t.stops){if(c.waiting_by_line.length===0)continue;const a=r.get(c.entity_id);if(a===void 0||a.size===0)continue;const s=n(c.y),l=c.waiting_up>=c.waiting_down?No:qo;for(const u of c.waiting_by_line){if(u.count===0)continue;const p=a.get(u.line);if(p===void 0)continue;const d=i.get(p);if(d===void 0)continue;const f=d.end-d.start;f<=o.figureStride||as(e,d.end-2,s,-1,f,u.count,l,o,c.entity_id)}}}const Rt=new Map;function pn(e){const t=Rt.get(e);if(t!==void 0)return t;const n=e.match(/^#?([0-9a-f]{6})$/i);if(!n||n[1]===void 0)return Rt.set(e,null),null;const o=parseInt(n[1],16),i=[o>>16&255,o>>8&255,o&255];return Rt.set(e,i),i}function Kt(e,t){const n=pn(e);if(n===null)return e;const[o,i,r]=n,c=a=>t>=0?Math.round(a+(255-a)*t):Math.round(a*(1+t));return`rgb(${c(o)}, ${c(i)}, ${c(r)})`}function Qo(e,t){const n=pn(e);if(n===null)return e;const[o,i,r]=n;return`rgba(${o}, ${i}, ${r}, ${t})`}function Ke(e,t){if(pn(e)!==null&&e.startsWith("#")){const n=Math.round(Math.max(0,Math.min(1,t))*255);return`${e}${n.toString(16).padStart(2,"0")}`}return Qo(e,t)}function Jo(e){let r=e;for(let a=0;a<3;a++){const s=1-r,l=3*s*s*r*.2+3*s*r*r*.2+r*r*r,u=3*s*s*.2+6*s*r*(.2-.2)+3*r*r*(1-.2);if(u===0)break;r-=(l-e)/u,r=Math.max(0,Math.min(1,r))}const c=1-r;return 3*c*c*r*.6+3*c*r*r*1+r*r*r}function us(e,t,n,o,i,r,c,a,s,l=!1){const u=o*.22,p=(i-4)/10.5,d=Math.max(1.2,Math.min(a.figureHeadR,u,p)),f=a.figureStride*(d/a.figureHeadR),g=3,m=2,h=o-g*2,k=Math.max(1,Math.floor((h-16)/f)),w=Math.min(r,k),b=w*f,S=t-b/2+f/2,E=n-m;for(let C=0;C<w;C++){const _=s?.[C]??Z(0,C);dn(e,S+C*f,E,d,c,_)}if(r>w){const C=`+${r-w}`,_=Math.max(8,a.fontSmall-1);e.font=`700 ${_.toFixed(1)}px ${z}`,e.textAlign="right",e.textBaseline="middle";const R=e.measureText(C).width,v=3,I=1.5,M=Math.ceil(R+v*2),x=Math.ceil(_+I*2),B=t+o/2-2,$=n-i+2,O=B-M;e.fillStyle="rgba(15, 15, 18, 0.85)",se(e,O,$,M,x,2),e.fill(),e.fillStyle="#fafafa",e.fillText(C,B-v,$+x/2)}if(l){const C=Math.max(10,Math.min(i*.7,o*.55));e.font=`800 ${C.toFixed(0)}px ${z}`,e.textAlign="center",e.textBaseline="middle";const _=n-i/2;e.fillStyle="rgba(15, 15, 18, 0.6)",e.fillText("F",t,_+1),e.fillStyle="rgba(239, 68, 68, 0.92)",e.fillText("F",t,_)}}const fs=Array.from({length:Vt},(e,t)=>Qo(pt.moving,.18*(1-t/Vt))),Dn=Object.fromEntries(Object.entries(pt).map(([e,t])=>[e,Kt(t,.18)]));function hs(e,t,n,o,i,r,c){const a=Math.max(2,r.figureHeadR*.9);for(const s of t.cars){if(s.target===void 0)continue;const l=c.get(s.target);if(l===void 0)continue;const u=t.stops[l];if(u===void 0)continue;const p=n.get(s.id);if(p===void 0)continue;const d=i(u.y)-r.carH/2,f=i(s.y)-r.carH/2;Math.abs(f-d)<.5||(e.strokeStyle="rgba(250, 250, 250, 0.5)",e.lineWidth=1,e.beginPath(),e.moveTo(p,f),e.lineTo(p,d),e.stroke(),e.fillStyle=Uo,e.beginPath(),e.arc(p,d,a,0,Math.PI*2),e.fill())}}function gs(e,t,n,o,i,r){if(t.phase!=="moving"||Math.abs(t.v)<.1)return;const c=o/2;for(let a=1;a<=Vt;a++){const s=r(t.y-t.v*Pr*a);e.fillStyle=fs[a-1]??"rgba(107, 107, 117, 0.06)",e.fillRect(n-c,s-i,o,i)}}function ms(e,t,n,o,i,r,c,a,s){const l=c(t.y),u=l-i,p=o/2,d=pt[t.phase]??"#6b6b75";e.fillStyle=d,e.fillRect(n-p,u,o,i),e.strokeStyle="rgba(10, 12, 16, 0.9)",e.lineWidth=1,e.strokeRect(n-p+.5,u+.5,o-1,i-1),e.strokeStyle=Dn[t.phase]??Dn.unknown,e.beginPath(),e.moveTo(n-p+1,u+1.5),e.lineTo(n+p-1,u+1.5),e.stroke();const f=t.capacity>0&&t.load>=t.capacity*.95;if((t.riders>0||f)&&us(e,n,l,o,i,t.riders,r,a,s,f),t.phase==="door-opening"||t.phase==="loading"||t.phase==="door-closing"){const g=Math.max(o*.2,Math.min(o*.4,8));e.strokeStyle="rgba(250, 250, 250, 0.85)",e.lineWidth=1.5,e.beginPath(),e.moveTo(n-g/2,l-.5),e.lineTo(n+g/2,l-.5),e.stroke()}}const On=6,bs=3,Mt=4,ve=3,me=2.5,te=2,vs=12,ys="rgba(37, 37, 48, 0.80)",Ss="#ECECEE",Wn=3,Hn=.3,ws=140,Nn=.85;function ks(e,t,n,o,i,r,c,a){const s=c.fontSmall+.5;e.font=`500 ${s}px ${z}`,e.textBaseline="middle",qn(e,"-0.1px");const l=performance.now(),u=Ke(t,.45),p=Ke(t,.5),d=Ke(t,.75),f=[];for(const[m,h]of o){const y=n.get(m);if(y===void 0)continue;const k=i.get(m);if(k===void 0)continue;const w=r(y.y),b=w-c.carH,S=Math.max(1,h.expiresAt-h.bornAt),E=h.expiresAt-l,C=E>S*Hn?1:Math.max(0,E/(S*Hn)),_=Math.max(0,l-h.bornAt),R=Math.min(1,_/ws),v=C*R;if(v<=0)continue;const I=e.measureText(h.glyph).width,M=I+Wn+e.measureText(h.text).width+On*2,x=s+bs*2+2,B=b-te-me-x,$=w+te+me+x>a,O=B<2&&!$?"below":"above",L=O==="above"?b-te-me-x:w+te+me;let W=k-M/2;const F=2,V=a-M-2;W<F&&(W=F),W>V&&(W=V),f.push({bubble:h,glyphW:I,alpha:v,cx:k,carTop:b,carBottom:w,bubbleW:M,bubbleH:x,side:O,bx:W,by:L,entrance:R})}const g=(m,h)=>!(m.bx+m.bubbleW<=h.bx||h.bx+h.bubbleW<=m.bx||m.by+m.bubbleH<=h.by||h.by+h.bubbleH<=m.by);for(let m=1;m<f.length;m++){const h=f[m];if(h===void 0)continue;let y=!1;for(let E=0;E<m;E++){const C=f[E];if(C!==void 0&&g(h,C)){y=!0;break}}if(!y)continue;const k=h.side==="above"?"below":"above",w=k==="above"?h.carTop-te-me-h.bubbleH:h.carBottom+te+me,b={...h,side:k,by:w};let S=!0;for(let E=0;E<m;E++){const C=f[E];if(C!==void 0&&g(b,C)){S=!1;break}}S&&(f[m]=b)}for(const m of f){const{bubble:h,glyphW:y,alpha:k,cx:w,carTop:b,carBottom:S,bubbleW:E,bubbleH:C,side:_,bx:R,by:v,entrance:I}=m,M=_==="above"?b-te:S+te,x=Math.min(Math.max(w,R+Mt+ve/2),R+E-Mt-ve/2),B=Jo(I),$=Nn+(1-Nn)*B;e.save(),e.globalAlpha=k,e.translate(x,M),e.scale($,$),e.translate(-x,-M),_s(e,R,v,E,C,Mt,_,x,M),e.shadowColor=p,e.shadowBlur=vs,e.fillStyle=ys,e.fill(),e.shadowBlur=0,e.shadowColor="transparent",e.strokeStyle=u,e.lineWidth=1,e.stroke();const O=v+C/2,L=R+On;e.textAlign="left",e.fillStyle=d,e.fillText(h.glyph,L,O),e.fillStyle=Ss,e.fillText(h.text,L+y+Wn,O),e.restore()}qn(e,"0px")}function _s(e,t,n,o,i,r,c,a,s){const l=Math.min(r,o/2,i/2);e.beginPath(),e.moveTo(t+l,n),c==="below"&&(e.lineTo(a-ve/2,n),e.lineTo(a,s),e.lineTo(a+ve/2,n)),e.lineTo(t+o-l,n),e.arcTo(t+o,n,t+o,n+l,l),e.lineTo(t+o,n+i-l),e.arcTo(t+o,n+i,t+o-l,n+i,l),c==="above"&&(e.lineTo(a+ve/2,n+i),e.lineTo(a,s),e.lineTo(a-ve/2,n+i)),e.lineTo(t+l,n+i),e.arcTo(t,n+i,t,n+i-l,l),e.lineTo(t,n+l),e.arcTo(t,n,t+l,n,l),e.closePath()}function qn(e,t){e.letterSpacing=t}const Zo={accel:"accel",cruise:"cruise",decel:"decel",idle:"idle"},st={accel:"#7dd3fc",cruise:"#fbbf24",decel:"#fda4af",idle:"#6b6b75"};function Cs(e,t,n,o,i,r){const c=i/2,a=o-r/2,s=pt[t.phase]??"#6b6b75",l=e.createLinearGradient(n,a,n,a+r);l.addColorStop(0,Kt(s,.14)),l.addColorStop(1,Kt(s,-.18)),e.fillStyle=l,se(e,n-c,a,i,r,Math.min(3,r*.16)),e.fill(),e.strokeStyle="rgba(10, 12, 16, 0.9)",e.lineWidth=1,e.stroke(),e.fillStyle="rgba(245, 158, 11, 0.55)",e.fillRect(n-c+2,a+r*.36,i-4,Math.max(1.5,r*.1))}function Ts(e,t,n,o,i){if(t.length===0)return;const r=7,c=4,a=i.fontSmall+2,s=n/2+8;e.font=`600 ${(i.fontSmall+.5).toFixed(1)}px ${z}`;const l=(d,f)=>{const g=[d.carName,ut(d.altitudeM),Xo(d.velocity),`${Zo[d.phase]} · ${d.layer}`];let m=0;for(const b of g)m=Math.max(m,e.measureText(b).width);const h=m+r*2,y=g.length*a+c*2;let k=f==="right"?d.cx+s:d.cx-s-h;k=Math.max(2,Math.min(o-h-2,k));const w=d.cy-y/2;return{hud:d,lines:g,bx:k,by:w,bubbleW:h,bubbleH:y,side:f}},u=(d,f)=>!(d.bx+d.bubbleW<=f.bx||f.bx+f.bubbleW<=d.bx||d.by+d.bubbleH<=f.by||f.by+f.bubbleH<=d.by),p=[];t.forEach((d,f)=>{let g=l(d,f%2===0?"right":"left");if(p.some(m=>u(g,m))){const m=l(d,g.side==="right"?"left":"right");if(p.every(h=>!u(m,h)))g=m;else{const h=Math.max(...p.map(y=>y.by+y.bubbleH));g={...g,by:h+4}}}p.push(g)});for(const d of p){e.save(),e.fillStyle="rgba(37, 37, 48, 0.92)",se(e,d.bx,d.by,d.bubbleW,d.bubbleH,4),e.fill(),e.fillStyle=st[d.hud.phase],e.fillRect(d.bx,d.by,2,d.bubbleH),e.strokeStyle="#2a2a35",e.lineWidth=1,se(e,d.bx,d.by,d.bubbleW,d.bubbleH,4),e.stroke(),e.textBaseline="middle",e.textAlign="left";for(let f=0;f<d.lines.length;f++){const g=d.by+c+a*f+a/2,m=d.lines[f]??"";e.fillStyle=f===0||f===3?st[d.hud.phase]:"rgba(240, 244, 252, 0.95)",e.fillText(m,d.bx+r,g)}e.restore()}}function Es(e,t,n,o,i,r){if(t.length===0)return;const c=18,a=10,s=6,l=5,u=r.fontSmall+2.5,d=s*2+5*u,f=c+s+(d+l)*t.length;e.save();const g=e.createLinearGradient(n,i,n,i+f);g.addColorStop(0,"#252530"),g.addColorStop(1,"#1a1a1f"),e.fillStyle=g,se(e,n,i,o,f,8),e.fill(),e.strokeStyle="#2a2a35",e.lineWidth=1,se(e,n,i,o,f,8),e.stroke(),e.strokeStyle="rgba(255,255,255,0.025)",e.beginPath(),e.moveTo(n+8,i+1),e.lineTo(n+o-8,i+1),e.stroke(),e.fillStyle="#a1a1aa",e.font=`600 ${(r.fontSmall-.5).toFixed(0)}px ${z}`,e.textAlign="left",e.textBaseline="middle",e.fillText("CLIMBERS",n+a,i+c/2+2);let m=i+c+s;for(const h of t){e.fillStyle="rgba(15, 15, 18, 0.55)",se(e,n+6,m,o-12,d,5),e.fill(),e.fillStyle=st[h.phase],e.fillRect(n+6,m,2,d);const y=n+a+4,k=n+o-a;let w=m+s+u/2;e.font=`600 ${(r.fontSmall+.5).toFixed(1)}px ${z}`,e.fillStyle="#fafafa",e.textAlign="left",e.fillText(h.carName,y,w),e.textAlign="right",e.fillStyle=st[h.phase],e.font=`600 ${(r.fontSmall-1).toFixed(1)}px ${z}`,e.fillText(Zo[h.phase].toUpperCase(),k,w);const b=h.etaSeconds!==void 0&&Number.isFinite(h.etaSeconds)?zo(h.etaSeconds):"—",S=[["Altitude",ut(h.altitudeM)],["Velocity",Xo(h.velocity)],["Dest",h.destinationName??"—"],["ETA",b]];e.font=`500 ${(r.fontSmall-.5).toFixed(1)}px ${z}`;for(const[E,C]of S)w+=u,e.textAlign="left",e.fillStyle="#8b8c92",e.fillText(E,y,w),e.textAlign="right",e.fillStyle="#fafafa",e.fillText(C,k,w);m+=d+l}e.restore()}function Is(e,t,n,o,i,r,c,a,s,l,u){l.length=e.cars.length;for(let p=0;p<e.cars.length;p++){const d=e.cars[p];d!==void 0&&(l[p]=d.id)}l.sort((p,d)=>p-d),u.clear();for(let p=0;p<l.length;p++){const d=l[p];d!==void 0&&u.set(d,p)}s.length=e.cars.length;for(let p=0;p<e.cars.length;p++){const d=e.cars[p];if(d===void 0)continue;const f=d.y,g=d.target!==void 0?a.get(d.target):void 0,m=g!==void 0?e.stops[g]:void 0,h=m?jo(f,m.y,d.v,i,r,c):void 0,y=u.get(d.id)??0,k=s[p];k===void 0?s[p]={cx:n,cy:t.toScreenAlt(f),altitudeM:f,velocity:d.v,phase:xn(d.v,o.get(d.id)??0,i),layer:Mn(f),carName:`Climber ${String.fromCharCode(65+y)}`,destinationName:m?.name,etaSeconds:h}:(k.cx=n,k.cy=t.toScreenAlt(f),k.altitudeM=f,k.velocity=d.v,k.phase=xn(d.v,o.get(d.id)??0,i),k.layer=Mn(f),k.carName=`Climber ${String.fromCharCode(65+y)}`,k.destinationName=m?.name,k.etaSeconds=h)}return s}const Ce=[[0,"#1d1a18","#161412"],[12e3,"#161519","#121116"],[5e4,"#0f0f15","#0c0c12"],[8e4,"#0a0a10","#08080d"],[2e5,"#06060a","#040407"]];function xt(e,t,n){return e+(t-e)*n}function At(e,t,n){const o=parseInt(e.slice(1),16),i=parseInt(t.slice(1),16),r=Math.round(xt(o>>16&255,i>>16&255,n)),c=Math.round(xt(o>>8&255,i>>8&255,n)),a=Math.round(xt(o&255,i&255,n));return`#${(r<<16|c<<8|a).toString(16).padStart(6,"0")}`}function Rs(e,t){let n=0;for(;n<Ce.length-1;n++){const l=Ce[n+1];if(l===void 0||e<=l[0])break}const o=Ce[n],i=Ce[Math.min(n+1,Ce.length-1)];if(o===void 0||i===void 0)return"#050810";const r=i[0]-o[0],c=r<=0?0:Math.max(0,Math.min(1,(e-o[0])/r)),a=At(o[1],i[1],c),s=At(o[2],i[2],c);return At(a,s,t)}const Ms=(()=>{const e=[];let t=1333541521;const n=()=>(t=t*1103515245+12345&2147483647,t/2147483647);for(let o=0;o<60;o++){const i=.45+Math.pow(n(),.7)*.55;e.push({altFrac:i,xFrac:n(),size:.3+n()*.9,alpha:.18+n()*.32})}return e})();function xs(e,t,n,o,i){const r=e.createLinearGradient(0,t.shaftBottom,0,t.shaftTop),c=Math.log10(1+t.axisMaxM/1e3),a=[0,.05,.15,.35,.6,1];for(const l of a){const u=1e3*(10**(l*c)-1);r.addColorStop(l,Rs(u,i))}e.fillStyle=r,e.fillRect(n,t.shaftTop,o-n,t.shaftBottom-t.shaftTop),e.save(),e.beginPath(),e.rect(n,t.shaftTop,o-n,t.shaftBottom-t.shaftTop),e.clip();for(const l of Ms){const u=t.axisMaxM*l.altFrac;if(u<8e4)continue;const p=t.toScreenAlt(u),d=n+l.xFrac*(o-n),f=l.alpha*(.7+.3*i);e.fillStyle=`rgba(232, 232, 240, ${f.toFixed(3)})`,e.beginPath(),e.arc(d,p,l.size,0,Math.PI*2),e.fill()}e.restore();const s=Lr(t.axisMaxM);e.font='500 10px system-ui, -apple-system, "Segoe UI", sans-serif',e.textBaseline="middle",e.textAlign="left";for(const l of s){const u=t.toScreenAlt(l.altitudeM);u<t.shaftTop||u>t.shaftBottom||(e.strokeStyle="rgba(200, 220, 255, 0.07)",e.lineWidth=1,e.beginPath(),e.moveTo(n,u),e.lineTo(o,u),e.stroke(),e.fillStyle="rgba(190, 210, 240, 0.30)",e.fillText(l.label,n+4,u-6))}}function As(e,t,n,o){const r=o-28,c=e.createLinearGradient(0,r,0,o);c.addColorStop(0,"rgba(0,0,0,0)"),c.addColorStop(.6,"rgba(245, 158, 11, 0.06)"),c.addColorStop(1,"rgba(245, 158, 11, 0.10)"),e.fillStyle=c,e.fillRect(t,r,n-t,28),e.strokeStyle=Ke("#f59e0b",.2),e.lineWidth=1,e.beginPath(),e.moveTo(t,o+.5),e.lineTo(n,o+.5),e.stroke()}function Ps(e,t,n){e.strokeStyle="rgba(160, 165, 180, 0.08)",e.lineWidth=3,e.beginPath(),e.moveTo(t,n.shaftTop),e.lineTo(t,n.shaftBottom),e.stroke(),e.strokeStyle="rgba(180, 188, 205, 0.40)",e.lineWidth=1,e.beginPath(),e.moveTo(t,n.shaftTop),e.lineTo(t,n.shaftBottom),e.stroke()}function Ls(e,t,n,o){const i=Math.max(5,o.figureHeadR*2.4);e.save(),e.strokeStyle="rgba(180, 188, 205, 0.18)",e.lineWidth=1,e.setLineDash([2,3]),e.beginPath(),e.moveTo(t,n-18),e.lineTo(t,n-i),e.stroke(),e.setLineDash([]),e.fillStyle="#2a2a35",e.strokeStyle="rgba(180, 188, 205, 0.45)",e.lineWidth=1,e.beginPath();for(let r=0;r<6;r++){const c=-Math.PI/2+r*Math.PI/3,a=t+Math.cos(c)*i,s=n+Math.sin(c)*i;r===0?e.moveTo(a,s):e.lineTo(a,s)}e.closePath(),e.fill(),e.stroke(),e.font=`500 ${(o.fontSmall-1).toFixed(0)}px system-ui, -apple-system, "Segoe UI", sans-serif`,e.fillStyle="rgba(160, 165, 180, 0.65)",e.textAlign="left",e.textBaseline="middle",e.fillText("Counterweight",t+i+6,n),e.restore()}function Bs(e,t,n,o,i,r,c){e.font=`${i.fontMain.toFixed(0)}px ui-sans-serif, system-ui, sans-serif`,e.textBaseline="middle";for(const a of t.stops){const s=n.toScreenAlt(a.y);if(s<n.shaftTop||s>n.shaftBottom)continue;const l=36;e.strokeStyle="rgba(220, 230, 245, 0.8)",e.lineWidth=1.6,e.beginPath(),e.moveTo(o-l/2,s),e.lineTo(o-5,s),e.moveTo(o+5,s),e.lineTo(o+l/2,s),e.stroke(),e.strokeStyle="rgba(160, 180, 210, 0.55)",e.lineWidth=1,e.beginPath(),e.moveTo(o-l/2,s),e.lineTo(o-5,s-5),e.moveTo(o+l/2,s),e.lineTo(o+5,s-5),e.stroke(),e.fillStyle="rgba(220, 230, 245, 0.95)",e.textAlign="right",e.fillText(Ko(e,a.name,c-4),r+c-4,s-1),e.fillStyle="rgba(160, 178, 210, 0.7)",e.font=`${(i.fontSmall-.5).toFixed(0)}px system-ui, -apple-system, "Segoe UI", sans-serif`,e.fillText(ut(a.y),r+c-4,s+10),e.font=`${i.fontMain.toFixed(0)}px ui-sans-serif, system-ui, sans-serif`}}function Fs(e,t,n){const o=Math.max(n.counterweightAltitudeM,1),i=Math.log10(1+o/1e3);return{axisMaxM:o,shaftTop:e,shaftBottom:t,toScreenAlt:r=>{const c=Math.log10(1+Math.max(0,r)/1e3),a=i<=0?0:Math.max(0,Math.min(1,c/i));return t-a*(t-e)}}}function $s(e,t,n,o,i,r,c){const a=Math.max(2,c.figureHeadR*.9);for(const s of t.cars){if(s.target===void 0)continue;const l=r.get(s.target);if(l===void 0)continue;const u=t.stops[l];if(u===void 0)continue;const p=i.get(s.id);if(p===void 0)continue;const d=n.toScreenAlt(u.y);Math.abs(p-d)<.5||(e.strokeStyle="rgba(250, 250, 250, 0.45)",e.lineWidth=1,e.beginPath(),e.moveTo(o,p),e.lineTo(o,d),e.stroke(),e.fillStyle=Uo,e.beginPath(),e.arc(o,d,a,0,Math.PI*2),e.fill())}}function Ds(e){const n=e%240/240;return(1-Math.cos(n*Math.PI*2))*.5}function Os(e,t,n,o,i,r,c){c.firstDrawAt===0&&(c.firstDrawAt=performance.now());const a=(performance.now()-c.firstDrawAt)/1e3,s=r.showDayNight?Ds(a):.5,l=n>=520&&o>=360,u=Math.min(120,Math.max(72,n*.16)),p=l?Math.min(220,Math.max(160,n*.24)):0,d=l?14:0,f=i.padX,g=f+u+4,m=n-i.padX-p-d,h=(g+m)/2,y=12,k=i.padTop+24,w=o-i.padBottom-18,b=Fs(k,w,r);xs(e,b,g+y,m-y,s),As(e,g+y,m-y,w),Ps(e,h,b),Ls(e,h,b.shaftTop,i),Bs(e,t,b,h,i,f,u);const S=Math.max(20,Math.min(34,m-g-8)),E=Math.max(16,Math.min(26,S*.72));i.carH=E,i.carW=S;const C=c.carCenters,_=c.stopIdxById;C.clear(),_.clear();for(let v=0;v<t.stops.length;v++){const I=t.stops[v];I!==void 0&&_.set(I.entity_id,v)}for(const v of t.cars)C.set(v.id,b.toScreenAlt(v.y));$s(e,t,b,h,C,_,i);for(const v of t.cars){const I=C.get(v.id);I!==void 0&&Cs(e,v,h,I,S,E)}const R=Is(t,b,h,c.prevVelocity,c.maxSpeed,c.acceleration,c.deceleration,_,c.hudBuf,c.idSortBuf,c.idRankBuf);R.sort((v,I)=>I.altitudeM-v.altitudeM),Ts(e,R,S,n-p-d,i),l&&Es(e,R,n-i.padX-p,p,k,i);for(const v of t.cars)c.prevVelocity.set(v.id,v.v);if(c.prevVelocity.size>t.cars.length)for(const v of c.prevVelocity.keys())C.has(v)||c.prevVelocity.delete(v)}const Ws=1e6;function ei(e,t){return e*Ws+t}function Hs(e){return{has:(t,n)=>e.has(ei(t,n))}}function Ns(e){const t=Math.max(0,Math.min(1,(e-320)/580)),n=(o,i)=>o+(i-o)*t;return{padX:n(6,14),padTop:n(22,30),padBottom:n(10,14),labelW:n(62,120),figureGutterW:n(40,70),gutterGap:n(3,5),shaftInnerW:n(28,52),minShaftInnerW:n(22,28),maxShaftInnerW:88,shaftSpacing:n(3,6),carW:n(22,44),carH:n(32,56),fontMain:n(10,12),fontSmall:n(9,10),carDotR:n(1.6,2.2),figureHeadR:n(2,2.8),figureStride:n(5.6,8)}}function Gn(e,t){let n,o=1/0;for(const i of e){const r=Math.abs(i.y-t);r<o&&(o=r,n=i)}return n!==void 0?{stop:n,dist:o}:void 0}const qs=.8,Gs=2;function Us(e,t,n){const o=performance.now();for(const i of t){const r=o-i.bornAt;if(r<0)continue;const c=Math.min(1,Math.max(0,r/i.duration)),a=Jo(c),s=i.startX+(i.endX-i.startX)*a,l=Math.sin(a*Math.PI*Gs*2)*qs,u=i.floorY+l,p=Xs(i.kind,c,a);if(p<=0)continue;const d=e.globalAlpha;e.globalAlpha=p,dn(e,s,u,n.figureHeadR,i.color,i.variant),e.globalAlpha=d}}function Xs(e,t,n){return e==="board"?t<.75?1:Math.max(0,1-(t-.75)/.25):e==="alight"?t<.2?t/.2:t>.6?Math.max(0,1-(t-.6)/.4):1:.7*(1-n)**1.2}function zs(e,t){const{count:n,enablePairs:o,halfPairW:i,now:r,stagger:c,duration:a,originX:s,endX:l,floorY:u,color:p}=t;let d=0,f=0;for(;d<n;){const g=o&&d+1<n?2:1;for(let m=0;m<g;m++){const h=g===2?m===0?-i:i:0;e.push({kind:"board",bornAt:r+f*c,duration:a,startX:s+h,endX:l+h,floorY:u,color:p,variant:Z(t.stopId,d+m+t.dirOffset)})}d+=g,f++}}function js(e,t){const{count:n,now:o,stagger:i,duration:r,startX:c,endX:a,floorY:s,color:l,stopId:u}=t;for(let p=0;p<n;p++)e.push({kind:"abandon",bornAt:o+p*i,duration:r,startX:c,endX:a,floorY:s,color:l,variant:Z(u,2e4+p)})}function Vs(e,t){const{count:n,enablePairs:o,halfPairW:i,now:r,stagger:c,duration:a,startX:s,endX:l,floorY:u,color:p}=t;let d=0,f=0;for(;d<n;){const g=o&&d+1<n?2:1;for(let m=0;m<g;m++){const h=d+m,y=g===2?m===0?-i:i:0;e.push({kind:"alight",bornAt:r+f*c,duration:a,startX:s+y,endX:l+y,floorY:u,color:p,variant:t.variants[t.variants.length-1-h]??Z(t.carId,h)})}d+=g,f++}}class ti{#e;#o;#t=window.devicePixelRatio||1;#d;#i=null;#a=-1;#r=new Map;#p;#n=new Map;#s=[];#c=null;#l=null;#u=new Map;#b=new Map;#P=new Map;#L=[];#B=[];#F=new Map;#v=1;#y=1;#S=1;#C=0;#w=0;#f=new Map;#T=new Map;#$=new Map;#k=new Map;#E=[];#D=new Map;#I=new Set;#O=Hs(this.#I);#W=[];#H=[];#N=[];#q=new Map;#R=new Map;#G=new Map;#M=new Map;#U=[];#X=[];#z=[];#g=new Map;constructor(t,n){this.#e=t;const o=t.getContext("2d");if(!o)throw new Error("2D context unavailable");this.#o=o,this.#p=n,this.#_(),this.#d=()=>{this.#_()},window.addEventListener("resize",this.#d)}dispose(){window.removeEventListener("resize",this.#d),this.#x()}get canvas(){return this.#e}setTetherConfig(t){this.#c=t,this.#A()}setAirportConfig(t){this.#l=t,this.#A(),t!==null?this.#j():this.#x()}#m=new Br;#h=null;#j(){if(this.#h!==null)return;const t=o=>{const i=this.#e.getBoundingClientRect(),r=o.clientX-i.left,c=o.clientY-i.top,a=Math.max(40,Math.min(i.width,i.height)*.07);this.#m.setHovered(this.#m.pick(r,c,a))},n=()=>{this.#m.setHovered(void 0)};this.#e.addEventListener("pointermove",t),this.#e.addEventListener("pointerleave",n),this.#h={move:t,leave:n}}#x(){this.#h!==null&&(this.#e.removeEventListener("pointermove",this.#h.move),this.#e.removeEventListener("pointerleave",this.#h.leave),this.#h=null,this.#m.setHovered(void 0))}#A(){this.#u.clear(),this.#w=0,this.#f.clear(),this.#g.clear()}setPhysics(t,n,o,i){Number.isFinite(t)&&t>0&&(this.#v=t),Number.isFinite(n)&&n>0&&(this.#y=n),Number.isFinite(o)&&o>0&&(this.#S=o),Number.isFinite(i)&&i>0&&(this.#C=i)}pushAssignment(t,n,o){let i=this.#f.get(t);i===void 0&&(i=new Map,this.#f.set(t,i)),i.set(o,n)}pushAbandon(t){this.#g.set(t,(this.#g.get(t)??0)+1)}#_(){this.#t=window.devicePixelRatio||1;const{clientWidth:t,clientHeight:n}=this.#e;if(t===0||n===0)return;const o=t*this.#t,i=n*this.#t;(this.#e.width!==o||this.#e.height!==i)&&(this.#e.width=o,this.#e.height=i),this.#o.setTransform(this.#t,0,0,this.#t,0,0)}#V(t,n){const o=this.#E.pop();return o!==void 0?(o.start=t,o.end=n,o):{start:t,end:n}}#Y(){for(const t of this.#k.values())this.#E.push(t);this.#k.clear()}draw(t,n,o,i=0){this.#_();const{clientWidth:r,clientHeight:c}=this.#e,a=this.#o;if(a.clearRect(0,0,r,c),t.stops.length===0||r===0||c===0)return;r!==this.#a&&(this.#i=Ns(r),this.#a=r);const s=this.#i;if(s===null)return;if(this.#l!==null){Jr(a,t,r,c,this.#l,i,this.#p,{maxSpeed:this.#v,acceleration:this.#y,deceleration:this.#S,weightCapacity:this.#C},this.#m);return}if(this.#c!==null){this.#K(t,r,c,s,n,o,this.#c);return}const l=t.stops.length===2,u=this.#T;u.clear();for(const T of t.cars)u.set(T.id,T);const p=this.#z;p.length=t.stops.length;for(let T=0;T<t.stops.length;T++)p[T]=t.stops[T];p.sort((T,A)=>T.y-A.y);const d=this.#U;d.length=p.length;for(let T=0;T<p.length;T++){const A=p[T];d[T]=A===void 0?0:A.y}const f=t.stops[0];if(f===void 0)return;let g=f.y,m=f.y;for(let T=1;T<t.stops.length;T++){const A=t.stops[T];if(A===void 0)continue;const H=A.y;H<g&&(g=H),H>m&&(m=H)}const h=d.length>=3?(d.at(-1)??0)-(d.at(-2)??0):1,k=g-1,w=m+h,b=Math.max(w-k,1e-4),S=l?18:0;let E,C;if(l)E=s.padTop+S,C=c-s.padBottom-S;else{let T=1/0;for(let ne=1;ne<d.length;ne++){const We=d[ne],He=d[ne-1];if(We===void 0||He===void 0)continue;const ke=We-He;ke>0&&ke<T&&(T=ke)}Number.isFinite(T)||(T=1);const H=48/T,j=Math.max(0,c-s.padTop-s.padBottom)/b,Q=Math.min(j,H),ue=b*Q;C=c-s.padBottom,E=C-ue}const _=T=>C-(T-k)/b*(C-E),R=this.#r;R.forEach(T=>T.length=0);for(const T of t.cars){const A=R.get(T.line);A?A.push(T):R.set(T.line,[T])}const v=this.#X;v.length=0;for(const T of R.keys())v.push(T);v.sort((T,A)=>T-A);let I=0;for(const T of v)I+=R.get(T)?.length??0;const M=Math.max(0,r-2*s.padX-s.labelW),x=s.figureStride*2,B=s.shaftSpacing*Math.max(I-1,0),O=(M-B)/Math.max(I,1),L=l?34:s.maxShaftInnerW,F=Math.max(s.minShaftInnerW,Math.min(L,O*.55)),V=Math.max(0,Math.min(O-F,x+s.figureStride*4)),hn=Math.max(14,F-6);let de=1/0;if(t.stops.length>=2)for(let T=1;T<d.length;T++){const A=d[T-1],H=d[T];if(A===void 0||H===void 0)continue;const q=_(A)-_(H);q>0&&q<de&&(de=q)}const yi=_(m)-2,Si=Number.isFinite(de)?de:s.carH,wi=l?s.carH:Si,ki=Math.max(14,Math.min(wi,yi));if(!l&&Number.isFinite(de)){const T=Math.max(1.5,Math.min(de*.067,4)),A=s.figureStride*(T/s.figureHeadR);s.figureHeadR=T,s.figureStride=A}s.shaftInnerW=F,s.carW=hn,s.carH=ki;const _i=s.padX+s.labelW,Ci=F+V,Oe=this.#W;Oe.length=0;const pe=this.#$;pe.clear(),this.#Y();const mt=this.#k;let gn=0;for(const T of v){const A=R.get(T)??[];for(const H of A){const q=_i+gn*(Ci+s.shaftSpacing),j=q,Q=q+V,ue=Q+F/2;Oe.push(ue),pe.set(H.id,ue),mt.set(H.id,this.#V(j,Q)),gn++}}const bt=this.#D;bt.clear();for(let T=0;T<t.stops.length;T++){const A=t.stops[T];A!==void 0&&bt.set(A.entity_id,T)}const mn=this.#I;mn.clear();{let T=0;for(const A of v){const H=R.get(A)??[];for(const q of H){if(q.phase==="loading"||q.phase==="door-opening"||q.phase==="door-closing"){const j=Gn(t.stops,q.y);j!==void 0&&j.dist<.5&&mn.add(ei(T,j.stop.entity_id))}T++}}}const vt=this.#q,yt=this.#R,St=this.#G,wt=this.#M;vt.clear(),yt.clear(),St.clear(),wt.clear();const kt=this.#H;kt.length=0;const _t=this.#N;_t.length=0;let bn=0;for(let T=0;T<v.length;T++){const A=v[T];if(A===void 0)continue;const H=R.get(A)??[],q=yr[T]??wr,j=Sr[T]??kr,Q=_r[T]??1,ue=Ir[T]??Rr,ne=Math.max(14,F*Q),We=Math.max(10,hn*Q),He=Math.max(10,s.carH),ke=T===2?Tr:T===3?Er:It;let Ne=1/0,Ct=-1/0,qe=1/0;for(const ee of H){vt.set(ee.id,ne),yt.set(ee.id,We),St.set(ee.id,He),wt.set(ee.id,ke);const fe=Oe[bn];if(fe===void 0)continue;const vn=Number.isFinite(ee.min_served_y)&&Number.isFinite(ee.max_served_y),Tt=vn?Math.max(E,_(ee.max_served_y)-s.carH-2):E,Ti=vn?Math.min(C,_(ee.min_served_y)+2):C;kt.push({cx:fe,top:Tt,bottom:Ti,fill:q,frame:j,width:ne}),fe<Ne&&(Ne=fe),fe>Ct&&(Ct=fe),Tt<qe&&(qe=Tt),bn++}v.length>1&&Number.isFinite(Ne)&&Number.isFinite(qe)&&_t.push({cx:(Ne+Ct)/2,top:qe,text:Cr[T]??`Line ${T+1}`,color:ue})}cs(a,kt),ls(a,_t,s),ds(a,p,_,s,Oe,r,this.#O,E,l),ps(a,t,_,s,mt,this.#f),hs(a,t,pe,vt,_,s,bt);for(const T of t.cars){const A=pe.get(T.id);if(A===void 0)continue;const H=yt.get(T.id)??s.carW,q=St.get(T.id)??s.carH,j=wt.get(T.id)??It,Q=this.#n.get(T.id);gs(a,T,A,H,q,_),ms(a,T,A,H,q,j,_,s,Q?.roster)}this.#Q(t,pe,mt,_,s,n),Us(a,this.#s,s),o&&o.size>0&&ks(a,this.#p,u,o,pe,_,s,r)}#K(t,n,o,i,r,c,a){const s={prevVelocity:this.#u,maxSpeed:this.#v,acceleration:this.#y,deceleration:this.#S,firstDrawAt:this.#w,carCenters:this.#b,stopIdxById:this.#P,hudBuf:this.#L,idSortBuf:this.#B,idRankBuf:this.#F};Os(this.#o,t,n,o,i,a,s),this.#w=s.firstDrawAt}#Q(t,n,o,i,r,c){const a=performance.now(),s=Math.max(1,c),l=Ar/s,u=80/s,p=Math.max(1.5,Math.min(2.5,r.figureStride*.45));for(const d of t.cars){const f=this.#n.get(d.id),g=n.get(d.id),m=Gn(t.stops,d.y),h=(d.phase==="loading"||d.phase==="door-closing")&&m!==void 0&&m.dist<.5?m.stop:void 0,y=h!==void 0&&h.waiting_up>=h.waiting_down,k=y?0:1e4;if(f&&g!==void 0&&h!==void 0){const b=d.riders-f.riders;if(b!==0){const S=i(h.y),E=this.#R.get(d.id)??r.carW,C=E>=r.figureStride*3,_=Math.min(Math.abs(b),6);if(b>0){const R=o.get(d.id),v=R!==void 0?R.end-2:g-20,I=y?No:qo,M=this.#f.get(h.entity_id);M!==void 0&&(M.delete(d.line),M.size===0&&this.#f.delete(h.entity_id)),zs(this.#s,{count:_,enablePairs:C,halfPairW:p,now:a,stagger:u,duration:l,originX:v,endX:g,floorY:S,color:I,stopId:h.entity_id,dirOffset:k})}else{const R=this.#M.get(d.id)??It,v=g+E/2+14,I=f.roster.slice(Math.max(0,f.roster.length-_));Vs(this.#s,{count:_,enablePairs:C,halfPairW:p,now:a,stagger:u,duration:l,startX:g,endX:v,floorY:S,color:R,variants:I,carId:d.id})}}}let w;if(f){const b=d.riders-f.riders;if(b===0)w=f.roster;else if(w=f.roster.slice(),b>0&&h!==void 0)for(let S=0;S<b;S++)w.push(Z(h.entity_id,S+k));else if(b>0)for(let S=0;S<b;S++)w.push(Z(d.id,w.length+S));else w.splice(w.length+b,-b)}else{w=[];for(let b=0;b<d.riders;b++)w.push(Z(d.id,b))}for(;w.length>d.riders;)w.pop();for(;w.length<d.riders;)w.push(Z(d.id,w.length));this.#n.set(d.id,{riders:d.riders,roster:w})}for(const d of t.stops){const f=this.#g.get(d.entity_id);f!==void 0&&js(this.#s,{count:Math.min(f,4),now:a,stagger:u,duration:l*2.2,startX:r.padX+r.labelW+20,endX:r.padX+r.labelW-16,floorY:i(d.y),color:Go,stopId:d.entity_id})}this.#g.clear();{let d=0;for(let f=0;f<this.#s.length;f++){const g=this.#s[f];g!==void 0&&a-g.bornAt<=g.duration&&(this.#s[d++]=g)}this.#s.length=d}if(this.#n.size>t.cars.length)for(const d of this.#n.keys())this.#T.has(d)||this.#n.delete(d)}}const Ys="#7dd3fc",Ks="#fda4af";async function Un(e,t,n,o,i){const r=xi(o,i),c=await cn.create(r,t,n),a=new ti(e.canvas,e.accent);if(a.setTetherConfig(o.tether??null),a.setAirportConfig(o.airport??null),o.tether||o.airport){const l=an(o,i);a.setPhysics(l.maxSpeed,l.acceleration,l.deceleration,l.weightCapacity)}const s=e.canvas.parentElement;if(s){const l=o.stops.length,p=o.tether?640:o.airport!==void 0?Math.max(180,Math.min(380,window.innerWidth*.3)):Math.max(200,l*16);s.style.setProperty("--shaft-min-h",`${p}px`)}return{strategy:t,sim:c,renderer:a,scenario:o,accent:e.accent,metricsEl:e.metrics,modeEl:e.mode,metricHistory:{avg_wait_s:[],max_wait_s:[],delivered:[],abandoned:[],utilization:[]},latestMetrics:null,bubbles:new Map}}function Te(e){e?.sim.dispose(),e?.renderer.dispose()}function ni(e,t){e.paneA&&t(e.paneA),e.paneB&&t(e.paneB)}const Qs=["avg_wait_s","max_wait_s","delivered","abandoned","utilization"],Js=120;function Xn(e,t,n,o){const i=e.sim.metrics();e.latestMetrics=i;for(const c of Qs){const a=e.metricHistory[c];a.push(i[c]),a.length>Js&&a.shift()}const r=performance.now();for(const[c,a]of e.bubbles)a.expiresAt<=r&&e.bubbles.delete(c);e.renderer.draw(t,n,e.bubbles,o)}const Zs={"elevator-assigned":1400,"elevator-arrived":1200,"elevator-repositioning":1600,"door-opened":550,"rider-boarded":850,"rider-exited":1600},ea=1e3;function ta(e,t,n){const o=performance.now(),i=new Map;for(const c of n.stops)i.set(c.entity_id,c.name);const r=c=>i.get(c)??`stop #${c}`;for(const c of t){const a=na(c,r);if(a===null)continue;const s=c.elevator;if(s===void 0)continue;const l=Zs[c.kind]??ea;e.bubbles.set(s,{glyph:a.glyph,text:a.text,bornAt:o,expiresAt:o+l})}}function na(e,t){switch(e.kind){case"elevator-assigned":return{glyph:"›",text:`To ${t(e.stop)}`};case"elevator-repositioning":return{glyph:"↻",text:`Reposition to ${t(e.stop)}`};case"elevator-arrived":return{glyph:"●",text:`At ${t(e.stop)}`};case"door-opened":return{glyph:"◌",text:"Doors open"};case"rider-boarded":return{glyph:"+",text:"Boarding"};case"rider-exited":return{glyph:"↓",text:`Off at ${t(e.stop)}`};default:return null}}const oa={Idle:"Quiet",UpPeak:"Morning rush",InterFloor:"Mixed",DownPeak:"Evening rush"};function zn(e){const t=e.sim.trafficMode();e.modeEl.dataset.mode!==t&&(e.modeEl.dataset.mode=t,e.modeEl.textContent=oa[t],e.modeEl.title=t)}function ia(){const e=a=>{const s=document.getElementById(a);if(!s)throw new Error(`missing element #${a}`);return s},t=a=>document.getElementById(a),n=(a,s)=>({root:e(`pane-${a}`),canvas:e(`shaft-${a}`),name:e(`name-${a}`),mode:e(`mode-${a}`),desc:e(`desc-${a}`),metrics:e(`metrics-${a}`),trigger:e(`strategy-trigger-${a}`),popover:e(`strategy-popover-${a}`),repoTrigger:e(`repo-trigger-${a}`),repoName:e(`repo-name-${a}`),repoPopover:e(`repo-popover-${a}`),accent:s,which:a}),o=a=>{const s=document.querySelector(`.tweak-row[data-key="${a}"]`);if(!s)throw new Error(`missing tweak row for ${a}`);const l=p=>{const d=s.querySelector(p);if(!d)throw new Error(`missing ${p} in tweak row ${a}`);return d},u=p=>s.querySelector(p);return{root:s,value:l(".tweak-value"),defaultV:l(".tweak-default-v"),dec:l(".tweak-dec"),inc:l(".tweak-inc"),reset:l(".tweak-reset"),trackFill:u(".tweak-track-fill"),trackDefault:u(".tweak-track-default"),trackThumb:u(".tweak-track-thumb")}},i={};for(const a of we)i[a]=o(a);const r={scenarioCards:e("scenario-cards"),compareToggle:e("compare"),seedInput:e("seed"),seedShuffleBtn:e("seed-shuffle"),speedInput:e("speed"),speedLabel:e("speed-label"),intensityInput:e("traffic"),intensityLabel:e("traffic-label"),playBtn:e("play"),resetBtn:e("reset"),shareBtn:e("share"),tweakBtn:e("tweak"),tweakPanel:e("tweak-panel"),tweakResetAllBtn:e("tweak-reset-all"),tweakRows:i,layout:e("layout"),loader:e("loader"),toast:e("toast"),phaseStrip:t("phase-strip"),phaseLabel:t("phase-label"),phaseProgress:t("phase-progress-fill"),shortcutsBtn:e("shortcuts"),shortcutSheet:e("shortcut-sheet"),shortcutSheetClose:e("shortcut-sheet-close"),paneA:n("a",Ys),paneB:n("b",Ks)};or(r);const c=document.getElementById("controls-bar");return c&&new ResizeObserver(([s])=>{if(!s)return;const l=Math.ceil(s.borderBoxSize[0]?.blockSize??s.contentRect.height);document.documentElement.style.setProperty("--controls-bar-h",`${l}px`)}).observe(c),r}const ra="modulepreload",sa=function(e,t){return new URL(e,t).href},jn={},at=function(t,n,o){let i=Promise.resolve();if(n&&n.length>0){let c=function(u){return Promise.all(u.map(p=>Promise.resolve(p).then(d=>({status:"fulfilled",value:d}),d=>({status:"rejected",reason:d}))))};const a=document.getElementsByTagName("link"),s=document.querySelector("meta[property=csp-nonce]"),l=s?.nonce||s?.getAttribute("nonce");i=c(n.map(u=>{if(u=sa(u,o),u in jn)return;jn[u]=!0;const p=u.endsWith(".css"),d=p?'[rel="stylesheet"]':"";if(!!o)for(let m=a.length-1;m>=0;m--){const h=a[m];if(h.href===u&&(!p||h.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${u}"]${d}`))return;const g=document.createElement("link");if(g.rel=p?"stylesheet":ra,p||(g.as="script"),g.crossOrigin="",g.href=u,l&&g.setAttribute("nonce",l),document.head.appendChild(g),p)return new Promise((m,h)=>{g.addEventListener("load",m),g.addEventListener("error",()=>h(new Error(`Unable to preload CSS for ${u}`)))})}))}function r(c){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=c,window.dispatchEvent(a),!a.defaultPrevented)throw c}return i.then(c=>{for(const a of c||[])a.status==="rejected"&&r(a.reason);return t().catch(r)})};class oi extends Error{location;constructor(t,n){super(t),this.name="ControllerError",this.location=n}}class ii extends Error{}const aa=1e3;async function ca(e,t){const n=(await at(async()=>{const{default:c}=await import("./worker-BbCGRlJo.js");return{default:c}},[],import.meta.url)).default;t?.throwIfAborted();const o=new n,i=()=>{const c=t?.reason;r.dispose(c instanceof Error?c:void 0)},r=new la(o,()=>t?.removeEventListener("abort",i));t?.addEventListener("abort",i);try{await r.init(e)}catch(c){throw r.dispose(),c}return r}class la{#e;#o;#t=new Map;#d=1;#i=!1;constructor(t,n=()=>{}){this.#e=t,this.#o=n,this.#e.addEventListener("message",this.#u),this.#e.addEventListener("error",this.#l),this.#e.addEventListener("messageerror",this.#l)}async init(t){await this.#c({kind:"init",id:this.#n(),payload:this.#s(t)})}async tick(t,n){const o=n?.wantVisuals??!1;return this.#a({kind:"tick",id:this.#n(),ticks:t,...o?{wantVisuals:!0}:{}},n?.timeoutMs)}async spawnRider(t,n,o,i,r){return this.#a({kind:"spawn-rider",id:this.#n(),origin:t,destination:n,weight:o,...i!==void 0?{patienceTicks:i}:{}},r?.timeoutMs)}async stageEvent(t,n){await this.#a({kind:"stage-event",id:this.#n(),event:t},n?.timeoutMs)}async setStrategy(t){await this.#c({kind:"set-strategy",id:this.#n(),strategy:t})}async loadController(t,n){const o=n?.unlockedApi??null;await this.#a({kind:"load-controller",id:this.#n(),source:t,unlockedApi:o},n?.timeoutMs)}async#a(t,n=aa){const o=this.#c(t);o.catch(()=>{});let i;const r=new Promise((c,a)=>{i=setTimeout(()=>{a(new ii(`Your code did not finish within ${n/1e3} s. Look for a loop that never ends.`))},n)});try{return await Promise.race([o,r])}finally{i!==void 0&&clearTimeout(i)}}async reset(t){await this.#c({kind:"reset",id:this.#n(),payload:this.#s(t)})}dispose(t=new Error("WorkerSim disposed")){this.#r(t)}#r(t){this.#i||(this.#i=!0,this.#e.removeEventListener("message",this.#u),this.#e.removeEventListener("error",this.#l),this.#e.removeEventListener("messageerror",this.#l),this.#e.terminate(),this.#p(t),this.#o())}#p(t){for(const n of this.#t.values())n.reject(t);this.#t.clear()}#n(){return this.#d++}#s(t){const n=new URL("pkg/elevator_wasm.js",document.baseURI).href,o=new URL("pkg/elevator_wasm_bg.wasm",document.baseURI).href;return{configRon:t.configRon,strategy:t.strategy,wasmJsUrl:n,wasmBgUrl:o,...t.reposition!==void 0?{reposition:t.reposition}:{}}}async#c(t){if(this.#i)throw new Error("WorkerSim disposed");return new Promise((n,o)=>{this.#t.set(t.id,{resolve:n,reject:o}),this.#e.postMessage(t)})}#l=t=>{const n=t.message,o=typeof n=="string"&&n.length>0?n:"worker errored before responding";this.#r(new Error(o))};#u=t=>{const n=t.data,o=this.#t.get(n.id);if(o)switch(this.#t.delete(n.id),n.kind){case"ok":o.resolve(void 0);return;case"tick-result":o.resolve(n.result);return;case"spawn-result":n.error!==null?o.reject(new Error(n.error)):o.resolve(n.riderId);return;case"error":{const i=n.line!==void 0&&n.column!==void 0?{line:n.line,column:n.column}:null;o.reject(i!==null?new oi(n.message,i):new Error(n.message));return}default:{const i=n.kind;o.reject(new Error(`WorkerSim: unknown reply kind "${String(i)}"`));return}}}}const da=`// Quest curriculum — sim global declaration.
// Loaded into Monaco's TypeScript service so the editor knows about
// the methods the player can call on the elevator-core wasm sim.

/** Number of a car or a stop, such as 0n. A line ref comes from lineForElevator. */
declare type Ref = bigint;

declare type StrategyName = "scan" | "look" | "nearest" | "etd" | "destination" | "rsr";
declare type ServiceMode = "normal" | "manual" | "out-of-service";
declare type Direction = "up" | "down";

/** Pending hall call at a floor. */
declare interface HallCall {
  readonly stop: number;
  readonly direction: Direction;
}

/**
 * Per-(car, stop) context the rank function receives.
 *
 * \`carDirection\` is the car's signed sweep direction:
 * \`+1\` heading up, \`-1\` heading down, \`0\` idle. It's an
 * integer rather than the \`HallCall\` "up" / "down" string union
 * because the rank function typically multiplies it (e.g. against
 * \`stopPosition - carPosition\`) for direction-aware costs.
 */
declare interface RankCtx {
  readonly car: Ref;
  readonly carPosition: number;
  readonly carDirection: -1 | 0 | 1;
  readonly stop: Ref;
  readonly stopPosition: number;
}

/** Lower returned cost wins; \`null\` excludes the pair from assignment. */
declare type RankFn = (ctx: RankCtx) => number | null;

/**
 * An event of the sim, or one that the stage sends, such as "fire-alarm".
 * The wasm package has no type for the second kind, so the fields are loose.
 * \`stop\`, \`elevator\` and \`rider\` are plain numbers: wrap them in
 * \`BigInt()\` to pass them to a method.
 */
declare interface PlayerEvent {
  readonly kind: string;
  readonly tick: number;
  readonly [key: string]: any;
}

declare const sim: {
  /** Append a stop to the back of the car's destination queue. */
  pushDestination(carRef: Ref, stopRef: Ref): void;
  /** Pending hall calls — riders waiting at floors. */
  hallCalls(): readonly HallCall[];
  /** Stop ids the riders inside the car have pressed. */
  carCalls(carRef: Ref): readonly number[];
  /** Take the events that fired before your code ran. Use onEvent for later events. */
  drainEvents(): readonly PlayerEvent[];
  /** Run a handler for each event of a kind, such as "hall-button-pressed". */
  onEvent(kind: string, handler: (event: PlayerEvent) => void): void;
  /** Swap to a built-in dispatch strategy. */
  setStrategy(name: StrategyName): boolean;
  /** Register a JS rank function as the dispatcher. */
  setStrategyJs(name: string, rank: RankFn): boolean;
  /** Switch a car between normal / manual / out-of-service. */
  setServiceMode(carRef: Ref, mode: ServiceMode): void;
  /** Drive a manual-mode car directly. Positive is up, negative is down. */
  setTargetVelocity(carRef: Ref, vMps: number): void;
  /** Hold the car's doors open for extra ticks. If the doors are not open, the hold waits until they are next fully open. */
  holdDoor(carRef: Ref, ticks: number): void;
  /** Cancel the holds that were made before this call. Open doors then close after at most their normal open time. */
  cancelDoorHold(carRef: Ref): void;
  /** Brake a manual-mode car at once, also between two floors. */
  emergencyStop(carRef: Ref): void;
  /** Canonical route between two stops. First entry is origin, last is destination. */
  shortestRoute(originStop: Ref, destStop: Ref): readonly number[];
  /** Send a rider who waits at a stop to a new destination. */
  reroute(riderRef: Ref, newDestStop: Ref): void;
  /** Stops that bridge two lines. */
  transferPoints(): readonly number[];
  /** Every stop that a rider can reach, transfers included. */
  reachableStopsFrom(stop: Ref): readonly number[];
  /** The line that a car runs on. */
  lineForElevator(carRef: Ref): Ref;
  /** Create a new stop on a line. Returns the new stop's id. */
  addStop(lineRef: Ref, name: string, position: number): Ref;
  /** Bind an existing stop to one more line. */
  addStopToLine(stopRef: Ref, lineRef: Ref): void;
  /** Put a line under a group's dispatcher. Returns the group that had it before. */
  assignLineToGroup(lineRef: Ref, groupId: number): number;
  /** Move a car to a different line. */
  reassignElevatorToLine(carRef: Ref, lineRef: Ref): void;
};
`,Vn="quest-runtime";let Pt=null,be=null;async function pa(){return Pt||be||(be=(async()=>{await ua();const e=await at(()=>import("./editor.main-_JLbhrMP.js").then(t=>t.b),__vite__mapDeps([0,1]),import.meta.url);return Pt=e,e})(),be.catch(()=>{be=null}),be)}async function ua(){const[{default:e},{default:t}]=await Promise.all([at(()=>import("./ts.worker-CiBnZy-4.js"),[],import.meta.url),at(()=>import("./editor.worker-CXt_Dwf_.js"),[],import.meta.url)]);globalThis.MonacoEnvironment={getWorker(n,o){return o==="typescript"||o==="javascript"?new e:new t}}}function fa(e){const n=e.languages.typescript?.typescriptDefaults;n&&(n.setCompilerOptions({target:7,module:99,lib:["esnext"],allowJs:!0,checkJs:!1,noImplicitAny:!1,strict:!1,noUnusedLocals:!1,noUnusedParameters:!1,noImplicitReturns:!1,allowNonTsExtensions:!0}),n.addExtraLib(da,"ts:filename/quest-sim-globals.d.ts"))}function ha(e){e.editor.defineTheme("quest-warm-dark",{base:"vs-dark",inherit:!0,rules:[],colors:{"editor.background":"#0f0f12","editor.foreground":"#fafafa","editorLineNumber.foreground":"#6b6b75","editorLineNumber.activeForeground":"#a1a1aa","editor.lineHighlightBackground":"#1a1a1f","editor.lineHighlightBorder":"#1a1a1f00","editor.selectionBackground":"#323240","editor.inactiveSelectionBackground":"#252530","editor.selectionHighlightBackground":"#2a2a35","editorCursor.foreground":"#f59e0b","editorWhitespace.foreground":"#3a3a45","editorIndentGuide.background1":"#2a2a35","editorIndentGuide.activeBackground1":"#3a3a45","editor.findMatchBackground":"#fbbf2440","editor.findMatchHighlightBackground":"#fbbf2420","editorBracketMatch.background":"#3a3a4580","editorBracketMatch.border":"#f59e0b80","editorOverviewRuler.border":"#2a2a35","scrollbar.shadow":"#00000000","scrollbarSlider.background":"#3a3a4540","scrollbarSlider.hoverBackground":"#3a3a4580","scrollbarSlider.activeBackground":"#3a3a45c0","editorWidget.background":"#1a1a1f","editorWidget.border":"#3a3a45","editorSuggestWidget.background":"#1a1a1f","editorSuggestWidget.border":"#3a3a45","editorSuggestWidget.foreground":"#fafafa","editorSuggestWidget.selectedBackground":"#323240","editorSuggestWidget.selectedForeground":"#fafafa","editorSuggestWidget.highlightForeground":"#f59e0b","editorSuggestWidget.focusHighlightForeground":"#fbbf24","editorHoverWidget.background":"#1a1a1f","editorHoverWidget.border":"#3a3a45"}})}async function ga(e){const t=await pa();fa(t),ha(t);const n=t.editor.create(e.container,{value:e.initialValue,language:e.language??"typescript",theme:"quest-warm-dark",readOnly:e.readOnly??!1,automaticLayout:!0,minimap:{enabled:!1},fontSize:13,scrollBeyondLastLine:!1,tabSize:2});return{getValue:()=>n.getValue(),setValue:o=>{n.setValue(o)},onDidChange(o){const i=n.onDidChangeModelContent(()=>{o()});return{dispose:()=>{i.dispose()}}},insertAtCursor(o){const r=n.getSelection()??{startLineNumber:1,startColumn:1,endLineNumber:1,endColumn:1};n.executeEdits("quest-snippet",[{range:r,text:o,forceMoveMarkers:!0}]),n.focus()},setRuntimeMarker(o){const i=n.getModel();if(!i)return;const r=o.message.split(`
`)[0]??o.message;t.editor.setModelMarkers(i,Vn,[{severity:t.MarkerSeverity.Error,message:r,startLineNumber:o.line,startColumn:o.column,endLineNumber:o.line,endColumn:o.column+1}]),n.revealLineInCenterIfOutsideViewport(o.line)},clearRuntimeMarker(){const o=n.getModel();o&&t.editor.setModelMarkers(o,Vn,[])},dispose:()=>{n.getModel()?.dispose(),n.dispose()}}}const ma=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 1",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "Floor 2", position: 4.0),
            StopConfig(id: StopId(2), name: "Floor 3", position: 8.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.2, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 90,
        weight_range: (50.0, 100.0),
    ),
)`,ba={id:"first-floor",title:"First Floor",brief:"Five riders at the lobby. Pick destinations and dispatch the car.",section:"basics",configRon:ma,unlockedApi:["pushDestination"],seedRiders:[{origin:0,destination:1,weight:75},{origin:0,destination:1,weight:75},{origin:0,destination:1,weight:75},{origin:0,destination:2,weight:75},{origin:0,destination:2,weight:75}],maxTicks:1500,baseline:"none",passFn:({delivered:e,abandoned:t})=>e>=5&&t===0,starFns:[({delivered:e,abandoned:t,endTick:n})=>e>=5&&t===0&&n<720,({delivered:e,abandoned:t,endTick:n})=>e>=5&&t===0&&n<660],starterCode:`// Stage 1 — First Floor
//
// Five riders at the lobby want to go up to Floor 2 or Floor 3.
// Use \`sim.pushDestination(carId, stopId)\` to send the car after them.
//
// Stop ids: 0 (Lobby), 1 (Floor 2), 2 (Floor 3).

// Send the car to Floor 3 first:
sim.pushDestination(0n, 2n);
`,hints:["`sim.pushDestination(carId, stopId)` queues a destination. Both ids are bigints — pass them with the `n` suffix.","There's only one car (id 0n). Queue it to visit each floor riders are waiting for.","Pass: deliver all five riders. 3★: do it before tick 660. Stop at Floor 2 on the way up to Floor 3."],failHint:({delivered:e,abandoned:t})=>{const n=[];return e<5&&n.push(`delivered ${e} of 5`),t>0&&n.push(`${t} abandoned`),`Run short — ${n.join(", ")}. Call \`sim.pushDestination(0n, stopId)\` for each floor riders are heading to so nobody times out.`},referenceSolution:`// Canonical stage-1 solution.
// Five riders at the lobby want F2 or F3 — queue both stops up front
// and let dispatch fan them out.

sim.pushDestination(0n, 1n);
sim.pushDestination(0n, 2n);
`},va=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 2",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "Floor 2", position: 4.0),
            StopConfig(id: StopId(2), name: "Floor 3", position: 8.0),
            StopConfig(id: StopId(3), name: "Floor 4", position: 12.0),
            StopConfig(id: StopId(4), name: "Floor 5", position: 16.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 60,
        weight_range: (50.0, 100.0),
    ),
)`,ya={id:"listen-up",title:"Listen for Calls",brief:"Riders are pressing hall buttons. Read the calls and dispatch the car.",section:"basics",configRon:va,unlockedApi:["pushDestination","hallCalls","onEvent","drainEvents"],seedRiders:[{origin:0,destination:2,atTick:0},{origin:0,destination:4,atTick:0},{origin:1,destination:0,atTick:60},{origin:0,destination:3,atTick:120},{origin:2,destination:0,atTick:180},{origin:0,destination:4,atTick:240},{origin:3,destination:1,atTick:300},{origin:0,destination:2,atTick:360},{origin:4,destination:0,atTick:420},{origin:0,destination:3,atTick:480},{origin:2,destination:4,atTick:540},{origin:0,destination:1,atTick:600}],maxTicks:4500,baseline:"nearest",passFn:({delivered:e,abandoned:t})=>e>=10&&t===0,starFns:[({delivered:e,abandoned:t,metrics:n})=>e>=10&&t===0&&n.avg_wait_s<30,({delivered:e,abandoned:t,metrics:n})=>e>=10&&t===0&&n.avg_wait_s<22],starterCode:`// Stage 2 — Listen for Calls
//
// New tools:
//   sim.hallCalls() returns an array of pending hall calls.
//   sim.onEvent(kind, handler) runs your handler for each new event.
//   sim.drainEvents() returns the events that fired before your code ran.
//
// Your code runs once, when the run starts. sim.hallCalls() gives the
// calls at that moment. A handler gets the calls that come later:
//
//   sim.onEvent("hall-button-pressed", (event) => {
//     // event.stop is the floor where a rider waits.
//   });

const calls = sim.hallCalls();
for (const call of calls) {
  sim.pushDestination(0n, BigInt(call.stop));
}
`,hints:["`sim.hallCalls()` returns objects with at least `{ stop, direction }`. Iterate them and dispatch the car.",'Your code runs once, but riders keep arriving. Use `sim.onEvent("hall-button-pressed", handler)` to send the car to `event.stop` for each new call.',"3★ needs an average wait under 22 s. The dispatcher also moves the car, so push only the floors where riders wait."],failHint:({delivered:e,abandoned:t})=>{const n=[];return e<10&&n.push(`delivered ${e} of 10`),t>0&&n.push(`${t} abandoned`),`Run short — ${n.join(", ")}. Iterate \`sim.hallCalls()\` and queue a destination for each pending call.`},referenceSolution:`// Canonical stage-2 solution.
// Serve the calls that are there at the start, then send the car to
// each new call when a rider presses the button.

for (const call of sim.hallCalls()) {
  sim.pushDestination(0n, BigInt(call.stop));
}

sim.onEvent("hall-button-pressed", (event) => {
  sim.pushDestination(0n, BigInt(event.stop));
});
`},Sa=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 3",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "Floor 2", position: 4.0),
            StopConfig(id: StopId(2), name: "Floor 3", position: 8.0),
            StopConfig(id: StopId(3), name: "Floor 4", position: 12.0),
            StopConfig(id: StopId(4), name: "Floor 5", position: 16.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 45,
        weight_range: (50.0, 100.0),
    ),
)`,wa={id:"car-buttons",title:"Car Buttons",brief:"Riders board and press destination floors. Read the buttons and serve them.",section:"basics",configRon:Sa,unlockedApi:["pushDestination","hallCalls","carCalls","onEvent","drainEvents"],seedRiders:[{origin:0,destination:2,atTick:0},{origin:0,destination:3,atTick:0},{origin:0,destination:4,atTick:30},{origin:0,destination:1,atTick:60},{origin:0,destination:3,atTick:90},{origin:1,destination:4,atTick:120},{origin:0,destination:2,atTick:150},{origin:0,destination:4,atTick:200},{origin:2,destination:0,atTick:250},{origin:0,destination:3,atTick:300},{origin:0,destination:1,atTick:350},{origin:3,destination:0,atTick:400},{origin:0,destination:4,atTick:450},{origin:0,destination:2,atTick:500},{origin:4,destination:1,atTick:550},{origin:0,destination:3,atTick:600},{origin:0,destination:4,atTick:650},{origin:0,destination:2,atTick:700}],maxTicks:4800,baseline:"nearest",passFn:({delivered:e,abandoned:t})=>e>=15&&t===0,starFns:[({delivered:e,abandoned:t,metrics:n})=>e>=15&&t===0&&n.max_wait_s<50,({delivered:e,abandoned:t,metrics:n})=>e>=15&&t===0&&n.max_wait_s<30],starterCode:`// Stage 3 — Car Buttons
//
// Riders board and press floors inside the car. \`sim.carCalls(carId)\`
// returns the pressed buttons for that car so you can queue
// destinations in response.
//
// Hall calls + car calls together — the car needs to pick up new
// riders and drop them off as it sweeps.
//
// Nobody is in the car when your code runs, so carCalls is empty at
// first. Read it again in a handler, for example after the doors close:
//
//   sim.onEvent("door-closed", () => { /* sim.carCalls(0n) */ });

const calls = sim.hallCalls();
for (const call of calls) {
  sim.pushDestination(0n, BigInt(call.stop));
}

const inside = sim.carCalls(0n);
for (const stop of inside) {
  sim.pushDestination(0n, BigInt(stop));
}
`,hints:["`sim.carCalls(carId)` returns an array of stop ids the riders inside that car have pressed.","Combine hall calls (riders waiting outside) and car calls (riders inside) into a single dispatch sweep — bouncing back and forth burns time.","3★ requires sub-30s max wait. Use `sim.onEvent(kind, handler)` with `hall-button-pressed` and `door-closed` to react the moment a call lands."],failHint:({delivered:e,abandoned:t})=>{const n=[];return e<15&&n.push(`delivered ${e} of 15`),t>0&&n.push(`${t} abandoned`),`Run short — ${n.join(", ")}. Combine \`hallCalls()\` and \`carCalls(carId)\` into one sweep so the car serves riders inside the cab too.`},referenceSolution:`// Canonical stage-3 solution.
// Hall calls and car calls together: queue each floor where a rider
// waits, and each cabin button after the doors close.

sim.onEvent("hall-button-pressed", (event) => {
  sim.pushDestination(0n, BigInt(event.stop));
});

sim.onEvent("door-closed", () => {
  for (const stop of sim.carCalls(0n)) {
    sim.pushDestination(0n, BigInt(stop));
  }
});
`},ka=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 4",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
            StopConfig(id: StopId(5), name: "F6", position: 20.0),
            StopConfig(id: StopId(6), name: "F7", position: 24.0),
            StopConfig(id: StopId(7), name: "F8", position: 28.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
        ElevatorConfig(
            id: 1, name: "Car 2",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 30,
        weight_range: (50.0, 100.0),
    ),
)`,_a={id:"builtin",title:"Stand on Shoulders",brief:"Two cars, eight stops, lunchtime rush. Pick a built-in dispatch strategy.",section:"basics",configRon:ka,unlockedApi:["setStrategy"],seedRiders:[{origin:0,destination:4,atTick:0},{origin:0,destination:5,atTick:0},{origin:0,destination:7,atTick:30},{origin:0,destination:3,atTick:60},{origin:0,destination:6,atTick:90},{origin:0,destination:2,atTick:120},{origin:0,destination:5,atTick:150},{origin:1,destination:4,atTick:180},{origin:0,destination:7,atTick:210},{origin:0,destination:3,atTick:240},{origin:2,destination:6,atTick:270},{origin:0,destination:5,atTick:300},{origin:5,destination:0,atTick:360},{origin:7,destination:0,atTick:390},{origin:4,destination:0,atTick:420},{origin:6,destination:0,atTick:450},{origin:3,destination:0,atTick:480},{origin:5,destination:1,atTick:510},{origin:7,destination:2,atTick:540},{origin:4,destination:0,atTick:570},{origin:6,destination:0,atTick:600},{origin:3,destination:0,atTick:630},{origin:5,destination:0,atTick:660},{origin:0,destination:4,atTick:690},{origin:0,destination:6,atTick:720},{origin:1,destination:7,atTick:750},{origin:2,destination:5,atTick:780},{origin:0,destination:3,atTick:810},{origin:0,destination:7,atTick:840},{origin:0,destination:5,atTick:870}],maxTicks:5e3,baseline:"scan",passFn:({delivered:e})=>e>=25,starFns:[({delivered:e,metrics:t})=>e>=25&&t.avg_wait_s<25,({delivered:e,metrics:t})=>e>=25&&t.avg_wait_s<18],starterCode:`// Stage 4 — Stand on Shoulders
//
// elevator-core ships built-in dispatch strategies: scan, look,
// nearest, etd, destination, rsr. Try them out:
//
//   sim.setStrategy("look");
//
// returns true on success, false if the name isn't a built-in.
// The default for this stage is SCAN — see if you can beat it.

sim.setStrategy("look");
`,hints:["`scan` sweeps end-to-end; `look` stops at the last request and reverses; `nearest` picks the closest idle car; `etd` minimises estimated time-to-destination.","Look at `metrics.avg_wait_s` to judge: lower is better. Try each strategy in turn — the deltas are small but visible.","3★ requires sub-18s average wait. ETD typically wins on heavy traffic; LOOK does little better than SCAN here."],failHint:({delivered:e})=>`Delivered ${e} of 25. Try a different built-in via \`sim.setStrategy("look" | "nearest" | "etd")\` — heavy traffic favours stronger heuristics.`,referenceSolution:`// Canonical stage-4 solution.
// ETD gives each call to the car that adds the least delay for all
// riders. That keeps both cars busy when traffic goes both ways.

sim.setStrategy("etd");
`};function D(e,t){const n=t.startTick??0,o=t.intervalTicks??30,i=t.destinations;if(i.length===0)throw new Error("arrivals: destinations must be non-empty");return Array.from({length:e},(r,c)=>{const a=i[c%i.length];return{origin:t.origin,destination:a,atTick:n+c*o,...t.weight!==void 0?{weight:t.weight}:{},...t.patienceTicks!==void 0?{patienceTicks:t.patienceTicks}:{}}})}const Ca=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 5",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
            StopConfig(id: StopId(5), name: "F6", position: 20.0),
            StopConfig(id: StopId(6), name: "F7", position: 24.0),
            StopConfig(id: StopId(7), name: "F8", position: 28.0),
            StopConfig(id: StopId(8), name: "F9", position: 32.0),
            StopConfig(id: StopId(9), name: "F10", position: 36.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
        ElevatorConfig(
            id: 1, name: "Car 2",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 25,
        weight_range: (50.0, 100.0),
    ),
)`,Ta={id:"choose",title:"Choose Wisely",brief:"Asymmetric morning rush. Pick the strategy that handles up-peak best.",section:"strategies",configRon:Ca,unlockedApi:["setStrategy"],seedRiders:[...D(36,{origin:0,destinations:[3,5,7,9,4,6,8,2,5,7,3,9],intervalTicks:20})],maxTicks:6500,baseline:"nearest",passFn:({delivered:e})=>e>=30,starFns:[({delivered:e,metrics:t})=>e>=30&&t.avg_wait_s<26,({delivered:e,metrics:t})=>e>=30&&t.avg_wait_s<24],starterCode:`// Stage 5 — Choose Wisely
//
// Up-peak traffic: most riders board at the lobby, all heading up.
// Some strategies handle this better than others. Try a few.

sim.setStrategy("etd");
`,hints:["Up-peak is exactly the case ETD was designed for: it minimises estimated time-to-destination across the assignment.","RSR (Relative System Response) factors direction and load-share into the cost; try it under heavier traffic.","3★ needs an average wait under 24 s. Run ETD and RSR and compare the numbers."],failHint:({delivered:e})=>`Delivered ${e} of 30. Up-peak rewards ETD or RSR — \`sim.setStrategy("etd")\` is a strong starting point.`,referenceSolution:`// Canonical stage-5 solution.
// Up-peak (most riders boarding at the lobby, all heading up) is
// exactly the case ETD was designed for — it minimises estimated
// time-to-destination across the assignment.

sim.setStrategy("etd");
`},Ea=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 6",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
            StopConfig(id: StopId(5), name: "F6", position: 20.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
        ElevatorConfig(
            id: 1, name: "Car 2",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 40,
        weight_range: (50.0, 100.0),
    ),
)`,Ia=`// Stage 6 — Your First rank()
//
// sim.setStrategyJs(name, rank) registers a JS function as the
// dispatch strategy. rank({ car, carPosition, stop, stopPosition })
// returns a number (lower = better) or null to exclude the pair.
//
// Implement nearest-car ranking: distance between car and stop.
// The distance to the stop where the car stands is 0. That is always
// the best score, so the car would never leave. Exclude that stop.

sim.setStrategyJs("my-rank", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  if (distance < 0.1) return null;
  return distance;
});
`,Ra={id:"rank-first",title:"Your First rank()",brief:"Implement dispatch as a function. Score each (car, stop) pair.",section:"strategies",configRon:Ea,unlockedApi:["setStrategyJs"],seedRiders:[...D(12,{origin:0,destinations:[2,4,5,3],intervalTicks:30}),...D(12,{origin:5,destinations:[0,1,2,3],startTick:240,intervalTicks:35})],maxTicks:3600,baseline:"nearest",passFn:({delivered:e})=>e>=20,starFns:[({delivered:e,metrics:t})=>e>=20&&t.avg_wait_s<16,({delivered:e,metrics:t})=>e>=20&&t.avg_wait_s<13],starterCode:Ia,hints:["The context object has `car` and `stop` (ids as bigints), and `carPosition` and `stopPosition` (numbers, in metres).","Returning `null` excludes the pair from assignment. If you exclude the stop where the car stands, a rider who arrives there waits until the car leaves and comes back.","3★ needs an average wait under 13 s. Return a high cost, such as 1000, for the stop where the car stands. The car then picks up riders there when it has no other work."],failHint:({delivered:e})=>`Delivered ${e} of 20. If a car does not leave a stop, give the stop where it stands a high cost. Also make sure that \`rank()\` returns a number or \`null\`: \`undefined\` or a string drops the pair from assignment.`,referenceSolution:`// Canonical stage-6 solution.
// Nearest car, with the car's own stop as the last choice.

sim.setStrategyJs("my-rank", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  if (distance < 0.1) return 1000;
  return distance;
});
`},Ma=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 7",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
            StopConfig(id: StopId(5), name: "F6", position: 20.0),
            StopConfig(id: StopId(6), name: "F7", position: 24.0),
            StopConfig(id: StopId(7), name: "F8", position: 28.0),
            StopConfig(id: StopId(8), name: "F9", position: 32.0),
            StopConfig(id: StopId(9), name: "F10", position: 36.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
        ElevatorConfig(
            id: 1, name: "Car 2",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
        ElevatorConfig(
            id: 2, name: "Car 3",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 20,
        weight_range: (50.0, 100.0),
    ),
)`,xa={id:"beat-etd",title:"Beat ETD",brief:"Three cars, mixed traffic. The strongest built-in is your baseline.",section:"strategies",configRon:Ma,unlockedApi:["setStrategyJs"],seedRiders:[...D(36,{origin:0,destinations:[4,6,8,2,5,9,3,7,6,8,4,5],intervalTicks:18}),...D(12,{origin:9,destinations:[0,1,2,3],startTick:360,intervalTicks:30})],maxTicks:7500,baseline:"etd",passFn:({delivered:e})=>e>=40,starFns:[({delivered:e,metrics:t})=>e>=40&&t.avg_wait_s<30,({delivered:e,metrics:t})=>e>=40&&t.avg_wait_s<26],starterCode:`// Stage 7 — Beat ETD
//
// ETD minimises estimated time-to-destination. It also knows where
// each rider wants to go. Your rank() knows:
//   - distance between car and stop (Stage 6)
//   - car direction (ctx.carDirection: 1 up, -1 down, 0 idle)
//   - which stop it is (ctx.stop and ctx.stopPosition)
//
// Start with distance, layer the rest in.

sim.setStrategyJs("rival-etd", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  if (distance < 0.1) return 1000;
  return distance;
});
`,hints:["Look at the traffic: 36 of the 48 riders wait at the lobby, and 12 wait at the top floor. Distance treats all floors the same.","`rank()` does not see how full a car is. Use what it has: distance, direction and the stop.","3★ needs an average wait under 26 s. Let the cost go up with `ctx.stopPosition`, so that the cars come back to the lobby first."],failHint:({delivered:e})=>`Delivered ${e} of 40. If a car does not leave a stop, give the stop where it stands a high cost. Then change the cost of the other stops to match the traffic.`,referenceSolution:`// Canonical stage-7 solution.
// Most riders wait at the lobby, so low stops cost less than high ones.

sim.setStrategyJs("lobby-first", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  if (distance < 0.1) return 1000;
  return distance + ctx.stopPosition;
});
`},Aa=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 8",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
            StopConfig(id: StopId(5), name: "F6", position: 20.0),
            StopConfig(id: StopId(6), name: "F7", position: 24.0),
            StopConfig(id: StopId(7), name: "F8", position: 28.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
        ElevatorConfig(
            id: 1, name: "Car 2",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 50,
        weight_range: (50.0, 100.0),
    ),
)`,Pa=`// Stage 8 — Event-Driven
//
// sim.onEvent(kind, handler) runs your handler for each event of
// that kind. Useful for reacting to specific moments:
//   - rider-spawned (a new wait begins)
//   - hall-button-pressed (a call lands)
//   - hall-call-cleared (a car answers the call)
//   - elevator-arrived (a stop completes)
//
// Each event has a \`tick\`. Build a rank() that incorporates
// pending hall-call ages.

const pressedAt = new Map();

sim.onEvent("hall-button-pressed", (event) => {
  pressedAt.set(event.stop, event.tick);
});

sim.setStrategyJs("event-aware", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  if (distance < 0.1) return 1000;
  // pressedAt.get(Number(ctx.stop)) is the tick of the call.
  return distance;
});
`,La={id:"events",title:"Event-Driven",brief:"React to events. Use call age to break ties when distance is equal.",section:"strategies",configRon:Aa,unlockedApi:["setStrategyJs","onEvent","drainEvents"],seedRiders:[...D(18,{origin:0,destinations:[3,5,7,4,6,2],intervalTicks:25}),...D(12,{origin:7,destinations:[0,1,2],startTick:360,intervalTicks:35})],maxTicks:6e3,baseline:"scan",passFn:({delivered:e})=>e>=25,starFns:[({delivered:e,metrics:t})=>e>=25&&t.avg_wait_s<24,({delivered:e,metrics:t})=>e>=25&&t.avg_wait_s<18],starterCode:Pa,hints:["`sim.onEvent(kind, handler)` gives you events such as `rider-spawned`, `hall-button-pressed`, `hall-call-cleared` and `elevator-departed`. Each one has a `kind` and a `tick`.","The rank function runs many times per tick. Store the tick of each call in an outer Map, keep the latest tick in a variable, and subtract the two inside `rank()` to get the age of the call.","3★ requires sub-18s average. Lower the cost of a stop a little for each tick that it waits. A small weight, such as 0.02 per tick, is enough."],failHint:({delivered:e})=>`Delivered ${e} of 25. Create a Map at load time and fill it in an \`onEvent\` handler. \`rank()\` reads it on each call to prefer older pending hall calls.`,referenceSolution:`// Canonical stage-8 solution.
// Nearest car, but a call gets cheaper while it waits.

const pressedAt = new Map();
let now = 0;

sim.onEvent("hall-button-pressed", (event) => {
  now = event.tick;
  if (!pressedAt.has(event.stop)) pressedAt.set(event.stop, now);
});

sim.onEvent("hall-call-cleared", (event) => {
  now = event.tick;
  pressedAt.delete(event.stop);
});

sim.onEvent("elevator-departed", (event) => {
  now = event.tick;
});

sim.setStrategyJs("call-age", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  if (distance < 0.1) return 1000;
  const age = now - (pressedAt.get(Number(ctx.stop)) ?? now);
  return Math.max(0, 100 + distance - 0.02 * age);
});
`},Ba=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 9",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
            StopConfig(id: StopId(5), name: "F6", position: 20.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 70,
        weight_range: (50.0, 100.0),
    ),
)`,Fa=`// Stage 9 — Take the Wheel
//
// Manual mode hands the car over to your code. After you switch:
//   sim.setServiceMode(carRef, "manual");
//   sim.setTargetVelocity(carRef, +2.5);  // m/s, +up -down
//
// A manual car goes where you drive it, but it does not stop for
// calls or open its doors. To serve riders, give it back:
//   sim.setServiceMode(carRef, "normal");
//
// sim.onEvent("passing-floor", handler) tells you where the car is.
//
// The dispatcher passes this stage without help. Drive the car
// yourself for a while and see what that costs.

sim.setStrategy("etd");
`,$a={id:"manual",title:"Take the Wheel",brief:"Switch a car to manual control. Drive it yourself.",section:"events-manual",configRon:Ba,unlockedApi:["setStrategy","setServiceMode","setTargetVelocity","onEvent"],seedRiders:[...D(10,{origin:0,destinations:[3,5,2,4],intervalTicks:70})],maxTicks:3600,baseline:"self-autopilot",passFn:({delivered:e})=>e>=8,starFns:[({delivered:e,metrics:t})=>e>=8&&t.avg_wait_s<28,({delivered:e,metrics:t})=>e>=8&&t.avg_wait_s<22],starterCode:Fa,hints:["Manual mode is a tradeoff: the car goes where you want, but nobody gets on or off until you give it back to the dispatcher.","Setting target velocity to 0 does not stop the car at once. The car slows down at its normal rate, so it can stop between two floors.",'3★ needs an average wait under 22 s. Start with `setStrategy("etd")` (the starter code), then add a short manual drive and return to `"normal"` in a `passing-floor` handler.'],failHint:({delivered:e})=>`Delivered ${e} of 8. A manual car does not serve riders. Call \`sim.setServiceMode(0n, "normal")\` in an \`onEvent\` handler to give the car back to the dispatcher.`,referenceSolution:`// Canonical stage-9 solution.
// Drive the car up by hand. Give it back to the dispatcher when it
// passes the first floor.

sim.setServiceMode(0n, "manual");
sim.setTargetVelocity(0n, 2.5);

sim.onEvent("passing-floor", () => {
  sim.setServiceMode(0n, "normal");
});
`},Da=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 10",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 30, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 80,
        weight_range: (50.0, 100.0),
    ),
)`,Oa=`// Stage 10 — Patient Boarding
//
// holdDoor(carRef, ticks) keeps the doors open for that many extra
// ticks. cancelDoorHold(carRef) cancels the holds, so open doors close
// after at most their normal open time. The door cycle in this stage is
// deliberately tight (30 ticks instead of 55) — without holdDoor,
// passengers can't always board in time.
//
// The strategy alone leaves one rider behind, and that rider gives
// up. Hold the doors in a handler. event.elevator is the car number:
//
//   sim.onEvent("door-opened", (event) => {
//     // sim.holdDoor(BigInt(event.elevator), ticks);
//   });

sim.setStrategy("nearest");
`,Wa={id:"hold-doors",title:"Patient Boarding",brief:"Tight door cycle. Hold the doors so slow riders make it in.",section:"events-manual",configRon:Da,unlockedApi:["setStrategy","onEvent","drainEvents","holdDoor","cancelDoorHold"],seedRiders:[...D(12,{origin:0,destinations:[2,3,4,1,3,2],intervalTicks:60,patienceTicks:1200})],maxTicks:3600,baseline:"none",passFn:({delivered:e,abandoned:t})=>e>=12&&t===0,starFns:[({metrics:e})=>e.avg_wait_s<10.5,({metrics:e})=>e.avg_wait_s<9.8],starterCode:Oa,hints:["`holdDoor(carRef, ticks)` extends the open phase by that many ticks; a second call adds its ticks to the first, and `cancelDoorHold(carRef)` cancels them all. Watch for `door-opened` events and hold briefly there.","Holding too long stalls dispatch. Try a hold of 20 to 60 ticks.","3★ requires an average wait under 9.8 s. Hold only as long as riders need to board: a shorter hold gets the car back to the lobby sooner."],failHint:({delivered:e,abandoned:t})=>{const n=[];return e<12&&n.push(`delivered ${e} of 12`),t>0&&n.push(`${t} abandoned`),`Run short — ${n.join(", ")}. The 30-tick door cycle is tight. Call \`sim.holdDoor(0n, 30)\` on each \`door-opened\` event so slow riders board.`},referenceSolution:`// Canonical stage-10 solution.
// Hold the doors for half a second each time that they open.

sim.setStrategy("nearest");

sim.onEvent("door-opened", (event) => {
  sim.holdDoor(BigInt(event.elevator), 30);
});
`},Ha=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 11",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
            StopConfig(id: StopId(5), name: "F6", position: 20.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
        ElevatorConfig(
            id: 1, name: "Car 2",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 50,
        weight_range: (50.0, 100.0),
    ),
)`,Na=`// Stage 11 — Fire Alarm
//
// During the run you get two events:
//   - fire-alarm (stop every car)
//   - alarm-cleared (return every car to service)
//
// emergencyStop(carRef) brings a car to a halt. It works only on a
// car in manual mode, so call setServiceMode(carRef, "manual") first.
// The cars are 0n and 1n.

sim.setStrategy("nearest");

sim.onEvent("fire-alarm", () => {
  // Stop every car here.
});
`,qa={id:"fire-alarm",title:"Fire Alarm",brief:"Halt every car cleanly when an alarm fires. Standard dispatch otherwise.",section:"events-manual",configRon:Ha,unlockedApi:["setStrategy","onEvent","drainEvents","emergencyStop","setServiceMode"],seedRiders:[...D(12,{origin:0,destinations:[2,3,4,5,1],intervalTicks:40}),...D(10,{origin:0,destinations:[3,5,2,4],startTick:600,intervalTicks:50})],maxTicks:4500,scheduledEvents:[{atTick:600,event:{kind:"fire-alarm"}},{atTick:900,event:{kind:"alarm-cleared"}}],baseline:"scan",passFn:({delivered:e,abandoned:t})=>e>=18&&t<=2,starFns:[({abandoned:e,metrics:t})=>e===0&&t.avg_wait_s<16,({abandoned:e,metrics:t})=>e===0&&t.avg_wait_s<8],starterCode:Na,hints:["`emergencyStop(carRef)` brakes a car at once, also between two floors. It throws if the car is not in manual mode.",'In the `fire-alarm` handler, call `setServiceMode(carRef, "manual")` and then `emergencyStop(carRef)` for each car. Dispatch gives no work to a car in manual mode.','3★ requires an average wait under 8 s and zero abandons. Set each car back to `"normal"` in an `alarm-cleared` handler, and try a stronger strategy than `nearest`.'],failHint:({delivered:e,abandoned:t})=>{const n=[];return e<18&&n.push(`delivered ${e} of 18`),t>2&&n.push(`${t} abandoned (max 2)`),`Run short — ${n.join(", ")}. Stop the cars on \`fire-alarm\`, then set each car to \`"normal"\` on \`alarm-cleared\` so that it serves riders again.`},referenceSolution:`// Canonical stage-11 solution.
// Halt both cars on the alarm. Return them to service when it clears.

const cars = [0n, 1n];

sim.setStrategy("etd");

sim.onEvent("fire-alarm", () => {
  for (const car of cars) {
    sim.setServiceMode(car, "manual");
    sim.emergencyStop(car);
  }
});

sim.onEvent("alarm-cleared", () => {
  for (const car of cars) {
    sim.setServiceMode(car, "normal");
  }
});
`},Ga=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 12",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
            StopConfig(id: StopId(5), name: "F6", position: 20.0),
            StopConfig(id: StopId(6), name: "F7", position: 24.0),
            StopConfig(id: StopId(7), name: "F8", position: 28.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
        ElevatorConfig(
            id: 1, name: "Car 2",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 35,
        weight_range: (50.0, 100.0),
    ),
)`,Ua=`// Stage 12 — Routes
//
// Riders have explicit routes between origin and destination. The
// controller can inspect them with shortestRoute(originStop,
// destinationStop) and send a waiting rider to a new destination
// with reroute(riderRef, newDestStop). The number of the rider is
// event.rider in a rider-spawned event.
//
// Most stages don't need this directly — riders are auto-routed at
// spawn. But understanding routes is the foundation for the
// multi-line topology stages later.

sim.setStrategy("etd");
`,Xa={id:"routes",title:"Routes & Reroutes",brief:"Explicit per-rider routes. Read them; understand them.",section:"topology",configRon:Ga,unlockedApi:["setStrategy","shortestRoute","reroute","onEvent","drainEvents"],seedRiders:[...D(20,{origin:0,destinations:[3,5,7,4,6,2],intervalTicks:25}),...D(10,{origin:7,destinations:[0,1,2,3],startTick:360,intervalTicks:40})],maxTicks:5e3,baseline:"scan",passFn:({delivered:e})=>e>=25,starFns:[({delivered:e,metrics:t})=>e>=25&&t.avg_wait_s<22,({delivered:e,metrics:t})=>e>=25&&t.avg_wait_s<16],starterCode:Ua,hints:["`sim.shortestRoute(originStop, destinationStop)` returns the canonical route as an array of stop ids. The first entry is the origin, the last is the destination.",'`sim.reroute(riderRef, newDestStop)` redirects a rider who waits at a stop. Use `sim.onEvent("rider-spawned", handler)` to get `event.rider`, and make it a bigint with `BigInt(event.rider)`.',"3★ requires sub-16s average wait. Compare ETD, RSR and nearest. The route API is here so you understand what's available, not because you need it for the optimization."],failHint:({delivered:e})=>`Delivered ${e} of 25. Default strategies handle this stage — the routes API is here to inspect, not to drive dispatch. \`sim.setStrategy("etd")\` is enough for the pass.`,referenceSolution:`// Canonical stage-12 solution.
// One line serves all stops here, so each route is direct: it has
// only an origin and a destination. The strategy does the work.

const route = sim.shortestRoute(0n, 7n);
if (route.length === 2) {
  sim.setStrategy("rsr");
}
`},za=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 13",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "L2", position: 4.0),
            StopConfig(id: StopId(2), name: "L3", position: 8.0),
            StopConfig(id: StopId(3), name: "Transfer", position: 12.0),
            StopConfig(id: StopId(4), name: "H1", position: 16.0),
            StopConfig(id: StopId(5), name: "H2", position: 20.0),
            StopConfig(id: StopId(6), name: "H3", position: 24.0),
        ],
        lines: Some([
            LineConfig(
                id: 0, name: "Low",
                serves: [StopId(0), StopId(1), StopId(2), StopId(3)],
                elevators: [
                    ElevatorConfig(
                        id: 0, name: "Low",
                        max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
                        weight_capacity: 800.0,
                        starting_stop: StopId(0),
                        door_open_ticks: 55, door_transition_ticks: 14,
                    ),
                ],
            ),
            LineConfig(
                id: 1, name: "High",
                serves: [StopId(3), StopId(4), StopId(5), StopId(6)],
                elevators: [
                    ElevatorConfig(
                        id: 1, name: "High",
                        max_speed: 3.0, acceleration: 1.5, deceleration: 2.0,
                        weight_capacity: 800.0,
                        starting_stop: StopId(3),
                        door_open_ticks: 55, door_transition_ticks: 14,
                    ),
                ],
            ),
        ]),
        groups: Some([
            GroupConfig(id: 0, name: "Low", lines: [0], dispatch: Scan),
            GroupConfig(id: 1, name: "High", lines: [1], dispatch: Scan),
        ]),
    ),
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 50,
        weight_range: (50.0, 100.0),
    ),
)`,ja=`// Stage 13 — Transfer Points
//
// Two cars on two lines that meet at the Transfer floor. Riders
// going lobby->H2 ride the Low car to Transfer, change to the
// High car, then ride to H2. The engine handles the change
// automatically when riders carry routes — your job here is just
// to keep dispatch healthy on both lines.
//
// transferPoints(), reachableStopsFrom(stop) and shortestRoute(a, b)
// tell you the topology, but you don't need them for the pass
// condition.

sim.setStrategy("etd");
`,Va={id:"transfers",title:"Transfer Points",brief:"Two lines that share a transfer floor. Keep both halves moving.",section:"topology",configRon:za,unlockedApi:["setStrategy","transferPoints","reachableStopsFrom","shortestRoute"],seedRiders:[...D(8,{origin:0,destinations:[1,2,1,2],intervalTicks:40}),...D(10,{origin:0,destinations:[4,5,6,4,5],startTick:60,intervalTicks:50}),...D(4,{origin:5,destinations:[0,1],startTick:480,intervalTicks:60})],maxTicks:4500,baseline:"scan",passFn:({delivered:e})=>e>=18,starFns:[({delivered:e,metrics:t})=>e>=18&&t.avg_wait_s<14,({delivered:e,metrics:t})=>e>=18&&t.avg_wait_s<8],starterCode:ja,hints:["`sim.transferPoints()` returns the stops that bridge two lines. In this building that is only stop 3, the Transfer floor.","`sim.shortestRoute(0n, 5n)` returns each stop where the rider gets on or off, so you can see the transfer. `sim.reachableStopsFrom(stop)` includes the stops that need a transfer.","3★ needs an average wait under 8 s. Both lines use the strategy that you set. Compare ETD with the others."],failHint:({delivered:e})=>`Delivered ${e} of 18. Two lines share the Transfer floor — keep ETD running on both halves so transfers don't pile up at the bridge.`,referenceSolution:`// Canonical stage-13 solution.
// Lobby (0) to H2 (5) goes through the one transfer floor. ETD keeps
// the wait at that floor short on both lines.

const [transfer] = sim.transferPoints();
const route = sim.shortestRoute(0n, 5n);

if (route.includes(transfer)) {
  sim.setStrategy("etd");
}
`},Ya=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 14",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 80,
        weight_range: (50.0, 100.0),
    ),
)`,Ka=`// Stage 14 — Build a Floor
//
// The building starts five stops tall. During the run you get a
// construction-complete event with the name and the position of the
// sixth floor. Riders come for that floor only after you add it:
//
//   const line = sim.lineForElevator(0n);
//   const newStop = sim.addStop(line, event.name, event.position);
//
// Standard dispatch otherwise.

sim.setStrategy("etd");

sim.onEvent("construction-complete", (event) => {
  // Add the floor here.
});
`,Qa={id:"build-floor",title:"Build a Floor",brief:"Add a stop mid-run. The new floor must join the line dispatch sees.",section:"topology",configRon:Ya,unlockedApi:["setStrategy","onEvent","lineForElevator","addStop","addStopToLine"],seedRiders:[...D(8,{origin:0,destinations:[2,3,4,1],intervalTicks:75}),...D(5,{origin:0,destinations:[5],startTick:660,intervalTicks:90}),...D(3,{origin:5,destinations:[0,2,0],startTick:720,intervalTicks:150})],addedStops:[5],scheduledEvents:[{atTick:600,event:{kind:"construction-complete",name:"F6",position:20}}],maxTicks:3600,baseline:"none",passFn:({delivered:e})=>e>=12,starFns:[({metrics:e})=>e.avg_wait_s<14,({metrics:e})=>e.avg_wait_s<9],starterCode:Ka,hints:["`sim.addStop(lineRef, name, position)` creates a stop on the supplied line and returns its id. Dispatch serves it from the next tick. `sim.lineForElevator(0n)` gives the line of the car.","`sim.addStopToLine(stopRef, lineRef)` binds an *existing* stop to one more line. You don't need it here, because `addStop` already puts the stop on its line. Note the arg order: stop first, then line.","3★ requires sub-9s average wait. Add the floor as soon as `construction-complete` comes, and compare the strategies."],failHint:({delivered:e})=>`Delivered ${e} of 12. The original floors bring only 8 riders. Call \`sim.addStop(sim.lineForElevator(0n), event.name, event.position)\` in a \`construction-complete\` handler to open the new floor.`,referenceSolution:`// Canonical stage-14 solution.
// Add the new floor to the car's line when construction is complete.

sim.setStrategy("nearest");

sim.onEvent("construction-complete", (event) => {
  sim.addStop(sim.lineForElevator(0n), event.name, event.position);
});
`},Ja=`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 15",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "L2", position: 4.0),
            StopConfig(id: StopId(2), name: "L3", position: 8.0),
            StopConfig(id: StopId(3), name: "L4", position: 12.0),
            StopConfig(id: StopId(4), name: "Sky", position: 16.0),
            StopConfig(id: StopId(5), name: "H1", position: 20.0),
            StopConfig(id: StopId(6), name: "H2", position: 24.0),
            StopConfig(id: StopId(7), name: "H3", position: 28.0),
            StopConfig(id: StopId(8), name: "H4", position: 32.0),
        ],
        lines: Some([
            LineConfig(
                id: 0, name: "Low",
                serves: [StopId(0), StopId(1), StopId(2), StopId(3), StopId(4)],
                elevators: [
                    ElevatorConfig(
                        id: 0, name: "Low",
                        max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
                        weight_capacity: 800.0,
                        starting_stop: StopId(0),
                        door_open_ticks: 55, door_transition_ticks: 14,
                    ),
                    ElevatorConfig(
                        id: 2, name: "Floater",
                        max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
                        weight_capacity: 800.0,
                        starting_stop: StopId(0),
                        door_open_ticks: 55, door_transition_ticks: 14,
                    ),
                ],
            ),
            LineConfig(
                id: 1, name: "High",
                serves: [StopId(4), StopId(5), StopId(6), StopId(7), StopId(8)],
                elevators: [
                    ElevatorConfig(
                        id: 1, name: "High",
                        max_speed: 3.0, acceleration: 1.5, deceleration: 2.0,
                        weight_capacity: 800.0,
                        starting_stop: StopId(4),
                        door_open_ticks: 55, door_transition_ticks: 14,
                    ),
                ],
            ),
        ]),
        groups: Some([
            GroupConfig(id: 0, name: "Low", lines: [0], dispatch: Scan),
            GroupConfig(id: 1, name: "High", lines: [1], dispatch: Scan),
        ]),
    ),
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 30,
        weight_range: (50.0, 100.0),
    ),
)`,Za=`// Stage 15 — Sky Lobby
//
// Three cars over nine stops, on two lines that meet at Sky. Each
// line has its own dispatcher group:
//   - low line (Lobby to Sky): cars 0n (Low) and 2n (Floater)
//   - high line (Sky to H4): car 1n (High)
//
// lineForElevator(carRef) returns the line of a car;
// reassignElevatorToLine(carRef, lineRef) moves a car;
// assignLineToGroup(lineRef, groupId) puts a line under a group's
// dispatcher (groupId is a plain number, not a bigint ref).
//
// Most riders wait at Sky for the high floors. Which line needs the
// Floater?

sim.setStrategy("etd");
`,ec={id:"sky-lobby",title:"Sky Lobby",brief:"Three cars, two zones, one sky lobby. Put the Floater where the riders are.",section:"topology",configRon:Ja,unlockedApi:["setStrategy","lineForElevator","assignLineToGroup","reassignElevatorToLine"],seedRiders:[...D(10,{origin:0,destinations:[2,3,6,1,7],intervalTicks:70}),...D(18,{origin:4,destinations:[8,6,7,5],intervalTicks:30}),...D(8,{origin:7,destinations:[4,5],startTick:200,intervalTicks:60})],maxTicks:7200,baseline:"etd",passFn:({delivered:e})=>e>=30,starFns:[({delivered:e,metrics:t})=>e>=30&&t.avg_wait_s<17,({delivered:e,metrics:t})=>e>=30&&t.avg_wait_s<10],starterCode:Za,hints:["`sim.assignLineToGroup(lineRef, groupId)` puts a line under a group's dispatcher; `groupId` is a plain integer (not a ref) and the call returns the group that had the line before. This building already has one group for each line, so you can leave the groups as they are.","`sim.reassignElevatorToLine(carRef, lineRef)` moves a car between lines without rebuilding the topology. `sim.lineForElevator(1n)` gives the line of the High car.","3★ requires sub-10s average wait. The Floater is the lever: put it on whichever side has the bigger queue and let the dedicated cars handle their bands."],failHint:({delivered:e})=>`Delivered ${e} of 30. One car serves all the high floors. Move the Floater there with \`sim.reassignElevatorToLine(2n, sim.lineForElevator(1n))\`.`,referenceSolution:`// Canonical stage-15 solution.
// Most riders wait on the high line, so move the Floater there.

sim.reassignElevatorToLine(2n, sim.lineForElevator(1n));
sim.setStrategy("etd");
`},Se=3,ae=[ba,ya,wa,_a,Ta,Ra,xa,La,$a,Wa,qa,Xa,Va,Qa,ec];function tc(e){return ae.find(t=>t.id===e)}function nc(e){const t=ae.findIndex(n=>n.id===e);if(!(t<0))return ae[t+1]}function P(e,t){const n=document.getElementById(e);if(!n)throw new Error(`${t}: missing #${e}`);return n}function ft(e){e.replaceChildren()}const ct="quest:code:v1:",ri="quest:bestStars:v1:",si=5e4;function $e(){try{return globalThis.localStorage??null}catch{return null}}function oc(e){const t=$e();if(!t)return null;try{const n=t.getItem(ct+e);if(n===null)return null;if(n.length>si){try{t.removeItem(ct+e)}catch{}return null}return n}catch{return null}}function ic(e,t){if(t.length>si)return;const n=$e();if(n)try{n.setItem(ct+e,t)}catch{}}function rc(e){const t=$e();if(t)try{t.removeItem(ct+e)}catch{}}function De(e){const t=$e();if(!t)return 0;let n;try{n=t.getItem(ri+e)}catch{return 0}if(n===null)return 0;const o=Number.parseInt(n,10);return!Number.isInteger(o)||o<0||o>3?0:o}function sc(e,t){const n=De(e);if(t<=n)return;const o=$e();if(o)try{o.setItem(ri+e,String(t))}catch{}}const ac={basics:"Basics",strategies:"Strategies","events-manual":"Events & Manual Control",topology:"Topology"},cc=["basics","strategies","events-manual","topology"];function lc(){return{root:P("quest-grid","quest-grid"),progress:P("quest-grid-progress","quest-grid"),sections:P("quest-grid-sections","quest-grid")}}function Lt(e,t){ft(e.sections);let n=0;const o=ae.length*Se;for(const i of cc){const r=ae.filter(l=>l.section===i);if(r.length===0)continue;const c=document.createElement("section");c.dataset.section=i;const a=document.createElement("h2");a.className="text-[10.5px] uppercase tracking-[0.08em] text-content-tertiary font-medium m-0 mb-2",a.textContent=ac[i],c.appendChild(a);const s=document.createElement("div");s.className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2";for(const l of r){const u=De(l.id);n+=u,s.appendChild(dc(l,u,t))}c.appendChild(s),e.sections.appendChild(c)}e.progress.textContent=`${n} / ${o}`}function dc(e,t,n){const o=ae.findIndex(p=>p.id===e.id),i=String(o+1).padStart(2,"0"),r=document.createElement("button");r.type="button",r.dataset.stageId=e.id,r.className="group flex flex-col gap-1 p-3 text-left bg-surface-elevated border border-stroke-subtle rounded-md cursor-pointer transition-colors duration-fast hover:bg-surface-hover hover:border-stroke focus-visible:outline-none focus-visible:border-accent";const c=document.createElement("div");c.className="flex items-baseline justify-between gap-2";const a=document.createElement("span");a.className="text-content-tertiary text-[10.5px] tabular-nums font-medium",a.textContent=i,c.appendChild(a);const s=document.createElement("span");s.className="text-[12px] tracking-[0.18em] tabular-nums leading-none",s.classList.add(t>0?"text-accent":"text-content-disabled"),s.setAttribute("aria-label",t===0?"no stars earned":`${t} of ${Se} stars earned`),s.textContent="★".repeat(t)+"☆".repeat(Se-t),c.appendChild(s),r.appendChild(c);const l=document.createElement("div");l.className="text-content text-[13px] font-semibold tracking-[-0.01em]",l.textContent=e.title,r.appendChild(l);const u=document.createElement("div");return u.className="text-content-tertiary text-[11px] leading-snug overflow-hidden text-ellipsis [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]",u.textContent=e.brief,r.appendChild(u),r.addEventListener("click",()=>{n(e.id)}),r}const pc=75;async function Yn(e,t,n,o,i,r){let c=o;for(;c<t.length;){const a=t[c];if(a===void 0||(a.atTick??0)>i)break;try{await e.spawnRider(a.origin,a.destination,a.weight??pc,a.patienceTicks,r)}catch(s){if(!(n.includes(a.origin)||n.includes(a.destination))||s instanceof ii)throw s}c+=1}return c}async function uc(e,t,n,o){for(const{event:i}of t.filter(({atTick:r})=>r<=n))await e.stageEvent({...i,tick:n},o);return t.filter(({atTick:i})=>i>n)}async function fc(e,t,n={}){const o=n.maxTicks??e.maxTicks,i=Math.max(1,Math.floor(n.batchTicks??60)),r=n.timeoutMs===void 0?{}:{timeoutMs:n.timeoutMs},c=await ca({configRon:e.configRon,strategy:"scan"},n.signal);try{const a=[...e.seedRiders].sort((g,m)=>(g.atTick??0)-(m.atTick??0)),s=e.addedStops??[];let l=await Yn(c,a,s,0,0,r),u=e.scheduledEvents??[];await c.loadController(t,{unlockedApi:e.unlockedApi,...r});let p=null,d=0;const f=n.onSnapshot!==void 0;for(;d<o;){const g=o-d,m=Math.min(i,g),h=await c.tick(m,{wantVisuals:f,...r});p=h.metrics,d=h.tick,u=await uc(c,u,d,r),l=await Yn(c,a,s,l,d,r),n.signal?.throwIfAborted();const y=Kn(p,d);if(n.onProgress)try{n.onProgress(y)}catch{}if(n.onSnapshot&&h.snapshot)try{n.onSnapshot(h.snapshot,h.events??[])}catch{}if(n.signal?.throwIfAborted(),e.passFn(y))return Qn(e,y,!0)}if(p===null)throw new Error("runStage: maxTicks must be positive");return Qn(e,Kn(p,d),!1)}finally{c.dispose()}}function Kn(e,t){return{metrics:e,endTick:t,delivered:e.delivered,abandoned:e.abandoned}}function Qn(e,t,n){if(!n)return{passed:!1,stars:0,grade:t};let o=1;return e.starFns[0]?.(t)&&(o=2,e.starFns[1]?.(t)&&(o=3)),{passed:!0,stars:o,grade:t}}function hc(e){const t=`Tick ${e.endTick}`;if(e.delivered===0&&e.abandoned===0)return`${t} · waiting…`;const n=[t,`${e.delivered} delivered`];e.abandoned>0&&n.push(`${e.abandoned} abandoned`);const o=e.metrics.avg_wait_s;return e.delivered>0&&Number.isFinite(o)&&o>0&&n.push(`${o.toFixed(1)}s avg wait`),n.join(" · ")}const ai=[{name:"pushDestination",signature:"pushDestination(carRef, stopRef): void",description:"Append a stop to the back of the car's destination queue."},{name:"hallCalls",signature:"hallCalls(): { stop, direction }[]",description:"Pending hall calls — riders waiting at floors."},{name:"carCalls",signature:"carCalls(carRef): number[]",description:"Stop ids the riders inside the car have pressed."},{name:"drainEvents",signature:"drainEvents(): PlayerEvent[]",description:"Take the events that fired before your code ran, such as the first riders. Use onEvent for later events."},{name:"onEvent",signature:"onEvent(kind, handler): void",description:'Run your handler for each new event of a kind, such as "hall-button-pressed" or "door-opened".'},{name:"setStrategy",signature:"setStrategy(name): boolean",description:"Swap to a built-in dispatch strategy by name (scan / look / nearest / etd / destination / rsr)."},{name:"setStrategyJs",signature:"setStrategyJs(name, rank): boolean",description:"Register your own ranking function as the dispatcher. Return a number per (car, stop) pair; null excludes."},{name:"setServiceMode",signature:"setServiceMode(carRef, mode): void",description:"Switch a car between normal / manual / out-of-service modes."},{name:"setTargetVelocity",signature:"setTargetVelocity(carRef, vMps): void",description:"Drive a manual-mode car directly. Positive is up, negative is down."},{name:"holdDoor",signature:"holdDoor(carRef, ticks): void",description:"Hold the car's doors open for the given number of extra ticks. If the doors are not open, the hold waits until they are next fully open. Calling again before the timer elapses extends the hold; cancelDoorHold clears it."},{name:"cancelDoorHold",signature:"cancelDoorHold(carRef): void",description:"Cancel the holds that were made before this call. Open doors then close after at most their normal open time."},{name:"emergencyStop",signature:"emergencyStop(carRef): void",description:"Brake a manual-mode car at once, also between two floors."},{name:"shortestRoute",signature:"shortestRoute(originStop, destStop): number[]",description:"Canonical route between two stops. First entry is origin, last is destination."},{name:"reroute",signature:"reroute(riderRef, newDestStop): void",description:"Send a rider who waits at a stop to a new destination."},{name:"transferPoints",signature:"transferPoints(): number[]",description:"Stops that bridge two lines — useful when ranking trips that may need a transfer."},{name:"reachableStopsFrom",signature:"reachableStopsFrom(stop): number[]",description:"Every stop that a rider can reach, transfers included."},{name:"lineForElevator",signature:"lineForElevator(carRef): bigint",description:"The line that a car runs on. Pass it to the methods that need a lineRef."},{name:"addStop",signature:"addStop(lineRef, name, position): bigint",description:"Create a new stop on a line. Returns the new stop's id. Dispatch starts routing to it on the next tick."},{name:"addStopToLine",signature:"addStopToLine(stopRef, lineRef): void",description:"Bind an existing stop to one more line. addStop already binds the stop to its line."},{name:"assignLineToGroup",signature:"assignLineToGroup(lineRef, groupId): number",description:"Put a line under a group's dispatcher (groupId is a plain number). Two groups means two independent dispatch passes; the call returns the group that had the line before."},{name:"reassignElevatorToLine",signature:"reassignElevatorToLine(carRef, lineRef): void",description:"Move a car to a different line. Useful for duty-banding when one zone is busier."}];new Map(ai.map(e=>[e.name,e]));function ci(e){const t=new Set(e);return ai.filter(n=>t.has(n.name))}function gc(){return{root:P("quest-api-panel","api-panel")}}function Jn(e,t){ft(e.root);const n=ci(t.unlockedApi);if(n.length===0){const r=document.createElement("p");r.className="text-content-tertiary text-[11px] m-0",r.textContent="No methods unlocked at this stage.",e.root.appendChild(r);return}const o=document.createElement("p");o.className="m-0 text-[10.5px] uppercase tracking-[0.08em] text-content-tertiary font-medium",o.textContent=`Unlocked at this stage (${n.length})`,e.root.appendChild(o);const i=document.createElement("ul");i.className="m-0 mt-1.5 p-0 list-none flex flex-col gap-1 text-[12px] leading-snug max-h-[200px] overflow-y-auto";for(const r of n){const c=document.createElement("li");c.className="px-2 py-1 rounded-sm bg-surface-elevated border border-stroke-subtle/50";const a=document.createElement("code");a.className="block font-mono text-[12px] text-content",a.textContent=r.signature,c.appendChild(a);const s=document.createElement("p");s.className="m-0 mt-0.5 text-[11.5px] text-content-secondary",s.textContent=r.description,c.appendChild(s),i.appendChild(c)}e.root.appendChild(i)}function mc(){return{root:P("quest-hints","hints-drawer"),count:P("quest-hints-count","hints-drawer"),list:P("quest-hints-list","hints-drawer")}}const Zn="quest-hints-more";function eo(e,t){ft(e.list);for(const o of e.root.querySelectorAll(`.${Zn}`))o.remove();const n=t.hints.length;if(n===0){e.count.textContent="(none for this stage)",e.root.removeAttribute("open");return}if(e.count.textContent=`(${n})`,t.hints.forEach((o,i)=>{const r=document.createElement("li");r.className="text-content-secondary leading-snug marker:text-content-tertiary",r.textContent=o,i>0&&(r.hidden=!0),e.list.appendChild(r)}),n>1){const o=document.createElement("button");o.type="button",o.className=`${Zn} mt-1.5 ml-5 text-[11.5px] tracking-[0.01em] text-content-tertiary hover:text-content underline underline-offset-2 cursor-pointer bg-transparent border-0 p-0`,o.textContent=`Show ${n-1} more`,o.addEventListener("click",()=>{for(const i of e.list.querySelectorAll("li[hidden]"))i.hidden=!1;o.remove()}),e.root.appendChild(o)}e.root.removeAttribute("open")}function bc(e,t){return{activeStage:e,currentView:t,run:null}}function vc(e,t){e.activeStage=t}function Bt(e,t){e.currentView=t}function yc(e){return Qt(e),e.run=new AbortController,e.run.signal}function Qt(e){e.run?.abort(),e.run=null}function je(e,t){return e.currentView==="stage"&&e.activeStage.id===t.id}function Sc(){return{root:P("quest-reference","reference-panel"),status:P("quest-reference-status","reference-panel"),code:P("quest-reference-code","reference-panel")}}function Ft(e,t,n={}){const o=t.referenceSolution,i=De(t.id);if(!o||i===0){e.root.hidden=!0,e.root.removeAttribute("open");return}e.root.hidden=!1,e.status.textContent=i===3?"(mastered)":"(unlocked)",e.code.textContent=o,n.collapse!==!1&&e.root.removeAttribute("open")}function wc(){const e="results-modal";return{root:P("quest-results-modal",e),title:P("quest-results-title",e),stars:P("quest-results-stars",e),detail:P("quest-results-detail",e),close:P("quest-results-close",e),retry:P("quest-results-retry",e),next:P("quest-results-next",e)}}function kc(e,t,n,o,i){t.passed?(e.title.textContent=t.stars===Se?"Mastered!":"Passed",e.stars.textContent="★".repeat(t.stars)+"☆".repeat(Se-t.stars)):(e.title.textContent="Did not pass",e.stars.textContent=""),e.detail.textContent=_c(t.grade,t.passed,o),e.retry.onclick=()=>{$t(e),n()},e.close.onclick=()=>{$t(e)};const r=i;r?(e.next.hidden=!1,e.next.onclick=()=>{$t(e),r()},e.retry.dataset.demoted="true"):(e.next.hidden=!0,e.next.onclick=null,delete e.retry.dataset.demoted),e.root.classList.add("show"),r?e.next.focus():e.close.focus()}function $t(e){e.root.classList.remove("show")}function _c(e,t,n){const o=`tick ${e.endTick}`,i=`${e.delivered} delivered, ${e.abandoned} abandoned`;if(t)return`${i} · finished by ${o}.`;if(n)try{const r=n(e);if(r)return`${i}. ${r}`}catch{}return`${i}. The pass condition wasn't met within the run budget.`}const Cc={pushDestination:"sim.pushDestination(0n, 2n);",hallCalls:"const calls = sim.hallCalls();",carCalls:"const inside = sim.carCalls(0n);",drainEvents:"const events = sim.drainEvents();",onEvent:`sim.onEvent("hall-button-pressed", (event) => {
  // event.stop, event.tick
});`,setStrategy:'sim.setStrategy("etd");',setStrategyJs:`sim.setStrategyJs("my-rank", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  return distance < 0.1 ? 1000 : distance;
});`,setServiceMode:'sim.setServiceMode(0n, "manual");',setTargetVelocity:"sim.setTargetVelocity(0n, 2.0);",holdDoor:"sim.holdDoor(0n, 60);",cancelDoorHold:"sim.cancelDoorHold(0n);",emergencyStop:"sim.emergencyStop(0n);",shortestRoute:"const route = sim.shortestRoute(0n, 4n);",reroute:"sim.reroute(/* riderRef */, /* newDestStop */ 4n);",transferPoints:"const transfers = sim.transferPoints();",reachableStopsFrom:"const reachable = sim.reachableStopsFrom(0n);",lineForElevator:"const line = sim.lineForElevator(0n);",addStop:'const newStop = sim.addStop(sim.lineForElevator(0n), "F6", 20.0);',addStopToLine:"sim.addStopToLine(/* stopRef */, /* lineRef */);",assignLineToGroup:"sim.assignLineToGroup(/* lineRef */, /* groupId */ 1);",reassignElevatorToLine:"sim.reassignElevatorToLine(0n, /* lineRef */);"};function to(e){return Cc[e]??`sim.${e}();`}function Tc(){return{root:P("quest-snippets","snippet-picker")}}function no(e,t,n){ft(e.root);const o=ci(t.unlockedApi);if(o.length!==0)for(const i of o){const r=document.createElement("button");r.type="button",r.className="inline-flex items-center px-2 py-0.5 rounded-sm bg-surface-elevated border border-stroke-subtle text-content text-[11.5px] font-mono cursor-pointer transition-colors duration-fast hover:bg-surface-hover hover:border-stroke",r.textContent=i.name,r.title=`Insert: ${to(i.name)}`,r.addEventListener("click",()=>{n.insertAtCursor(to(i.name))}),e.root.appendChild(r)}}const Ec="#f59e0b",oo="Loading editor…",io="The code editor did not load. Press Run to try again, or reload the page.";function Ic(){const e="quest-pane";return{root:P("quest-pane",e),gridView:P("quest-grid",e),stageView:P("quest-stage-view",e),backBtn:P("quest-back-to-grid",e),title:P("quest-stage-title",e),brief:P("quest-stage-brief",e),stageStars:P("quest-stage-stars",e),editorHost:P("quest-editor",e),runBtn:P("quest-run",e),resetBtn:P("quest-reset",e),result:P("quest-result",e),progress:P("quest-progress",e),shaft:P("quest-shaft",e),shaftIdle:P("quest-shaft-idle",e)}}function Dt(e,t){e.title.textContent=t.title,e.brief.textContent=t.brief;const n=De(t.id);n===0?e.stageStars.textContent="":e.stageStars.textContent="★".repeat(n)+"☆".repeat(Se-n)}function Ot(e,t){e.gridView.classList.toggle("hidden",t!=="grid"),e.gridView.classList.toggle("flex",t==="grid"),e.stageView.classList.toggle("hidden",t!=="stage"),e.stageView.classList.toggle("flex",t==="stage")}async function Rc(e){const t=Ic(),n=v=>{const I=tc(v);if(I)return I;const M=ae[0];if(!M)throw new Error("quest-pane: stage registry is empty");return M},o=bc(n(e.initialStageId),"grid");Dt(t,o.activeStage);const i=gc();Jn(i,o.activeStage);const r=mc();eo(r,o.activeStage);const c=Sc();Ft(c,o.activeStage);const a=lc(),s=new ti(t.shaft,Ec);let l=null,u=oo;const p=wc(),d=300;let f=null,g=!1;const m=()=>{g||(f!==null&&clearTimeout(f),f=setTimeout(h,d))},h=()=>{f===null||l===null||(clearTimeout(f),f=null,ic(o.activeStage.id,l.getValue()))},y=v=>{g=!0;try{l?.setValue(v)}finally{g=!1}};window.addEventListener("pagehide",h),document.addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"&&h()});const k=Tc(),w=v=>oc(v.id)??v.starterCode,b=async()=>{t.runBtn.disabled=!0,t.resetBtn.disabled=!0,u=oo,t.result.textContent=u;const v=o.activeStage;try{l=await ga({container:t.editorHost,initialValue:w(v),language:"typescript"}),l.onDidChange(()=>{m()}),o.activeStage!==v&&y(w(o.activeStage)),no(k,o.activeStage,l),t.resetBtn.disabled=!1,u=""}catch(I){console.error(I),u=io,G(e.toastEl,io)}t.runBtn.disabled=!1,t.result.textContent=u},S=()=>{o.run!==null&&(Qt(o),t.runBtn.disabled=!1),t.shaftIdle.hidden=!1;const v=t.shaft.getContext("2d");v&&v.clearRect(0,0,t.shaft.width,t.shaft.height)},E=(v,I)=>{h(),vc(o,v),Dt(t,v),Jn(i,v),eo(r,v),Ft(c,v),l!==null&&no(k,v,l),y(w(v)),l?.clearRuntimeMarker(),t.result.textContent=u,t.progress.textContent="",S(),Ot(t,"stage"),Bt(o,"stage"),e.onStageChange?.(v.id)},C=()=>{h(),S(),t.result.textContent="",t.progress.textContent="",Ot(t,"grid"),Bt(o,"grid"),Lt(a,v=>{E(n(v))}),e.onBackToGrid?.()};Lt(a,v=>{E(n(v))});const _=e.landOn??"grid";Ot(t,_),Bt(o,_);const R=async()=>{if(l===null){await b();return}const v=l,I=o.activeStage;t.runBtn.disabled=!0,t.result.textContent="Running…",t.progress.textContent="",v.clearRuntimeMarker();let M=null,x=0,B=[];const $=yc(o),O=()=>{if(!$.aborted){if(M!==null){for(const L of B)s.pushAbandon(L);B=[],s.draw(M,1)}requestAnimationFrame(O)}};t.shaftIdle.hidden=!0,requestAnimationFrame(O);try{const L=await fc(I,v.getValue(),{signal:$,onProgress:W=>{je(o,I)&&(t.progress.textContent=hc(W))},onSnapshot:(W,F)=>{M=W;for(const V of F)V.kind==="rider-abandoned"&&B.push(V.stop);x+=1}});if(L.passed){const W=De(I.id);L.stars>W&&(sc(I.id,L.stars),Lt(a,F=>{E(n(F),{fromGrid:!0})}),je(o,I)&&Dt(t,o.activeStage)),je(o,I)&&Ft(c,o.activeStage,{collapse:!1})}if(je(o,I)){t.result.textContent="",t.progress.textContent="";const W=L.passed?nc(I.id):void 0,F=W?()=>{E(W,{fromGrid:!1})}:void 0;kc(p,L,()=>void R(),I.failHint,F)}}catch(L){if(!$.aborted){const W=L instanceof Error?L.message:String(L);t.result.textContent=`Error: ${W}`,t.progress.textContent="",L instanceof oi&&L.location!==null&&v.setRuntimeMarker({line:L.location.line,column:L.location.column,message:W})}}finally{if(!$.aborted&&(t.runBtn.disabled=!1,Qt(o),x===0)){const L=t.shaft.getContext("2d");L&&L.clearRect(0,0,t.shaft.width,t.shaft.height),t.shaftIdle.hidden=!1}}};t.runBtn.addEventListener("click",()=>{R()}),t.resetBtn.addEventListener("click",()=>{window.confirm(`Reset ${o.activeStage.title} to its starter code?`)&&(rc(o.activeStage.id),y(o.activeStage.starterCode),l?.clearRuntimeMarker(),t.result.textContent="")}),t.backBtn.addEventListener("click",()=>{C()}),await b()}async function Mc(e,t){const n=new URLSearchParams(window.location.search).has("qs");try{await Rc({initialStageId:e.permalink.questStage,landOn:n?"stage":"grid",toastEl:t,onStageChange:o=>{e.permalink={...e.permalink,questStage:o},X(e.permalink)},onBackToGrid:()=>{e.permalink={...e.permalink,questStage:N.questStage},X(e.permalink)}})}catch(o){console.error(o),G(t,`Quest did not start: ${o.message}`)}}function li(e,t,n,o,i,r,c,a,s){const l=document.createDocumentFragment();for(const u of t){const p=document.createElement("button");p.type="button",p.className="strategy-option",p.setAttribute("role","menuitemradio"),p.setAttribute("aria-checked",u===r?"true":"false"),p.dataset[i]=u;const d=document.createElement("span");d.className="strategy-option-name";const f=document.createElement("span");if(f.className="strategy-option-label",f.textContent=n[u],d.appendChild(f),c&&u===c){const m=document.createElement("span");m.className="strategy-option-sibling",m.textContent=`also in ${a}`,d.appendChild(m)}const g=document.createElement("span");g.className="strategy-option-desc",g.textContent=o[u],p.append(d,g),p.addEventListener("click",()=>{s(u)}),l.appendChild(p)}e.replaceChildren(l)}function ce(e,t){const n=Be[t],o=Bo[t];e.repoName.textContent!==n&&(e.repoName.textContent=n),e.repoTrigger.setAttribute("aria-label",`Change idle-parking strategy (currently ${n})`),e.repoTrigger.title=o}function ro(e,t,n,o,i){li(e.repoPopover,er,Be,Bo,"reposition",t,n,o,i)}function Me(e,t,n){const{repositionA:o,repositionB:i,compare:r}=e.permalink;ro(t.paneA,o,r?i:null,"B",c=>void ao(e,t,"a",c,n)),ro(t.paneB,i,r?o:null,"A",c=>void ao(e,t,"b",c,n))}function Jt(e,t){e.repoPopover.hidden=!t,e.repoTrigger.setAttribute("aria-expanded",String(t))}function di(e){return!e.paneA.repoPopover.hidden||!e.paneB.repoPopover.hidden}function Zt(e){Jt(e.paneA,!1),Jt(e.paneB,!1)}function ht(e){tn(e),Zt(e)}function so(e,t,n,o){n.repoTrigger.addEventListener("click",i=>{i.stopPropagation();const r=n.repoPopover.hidden;ht(t),r&&(Me(e,t,o),Jt(n,!0))})}async function ao(e,t,n,o,i){if((n==="a"?e.permalink.repositionA:e.permalink.repositionB)===o){Zt(t);return}n==="a"?(e.permalink={...e.permalink,repositionA:o},ce(t.paneA,o)):(e.permalink={...e.permalink,repositionB:o},ce(t.paneB,o)),X(e.permalink),Me(e,t,i),Zt(t),await i(),G(t.toast,`${n==="a"?"A":"B"} park: ${Be[o]}`)}function xc(e){document.addEventListener("click",t=>{if(!pi(e)&&!di(e))return;const n=t.target;if(n instanceof Node){for(const o of[e.paneA,e.paneB])if(o.popover.contains(n)||o.trigger.contains(n)||o.repoPopover.contains(n)||o.repoTrigger.contains(n))return;ht(e)}})}function le(e,t){const n=ye[t],o=Lo[t];e.name.textContent!==n&&(e.name.textContent=n),e.desc.textContent!==o&&(e.desc.textContent=o),e.trigger.setAttribute("aria-label",`Change dispatch strategy (currently ${n})`),e.trigger.title=o}function co(e,t,n,o,i){li(e.popover,Zi,ye,Lo,"strategy",t,n,o,i)}function xe(e,t,n){const{strategyA:o,strategyB:i,compare:r}=e.permalink;co(t.paneA,o,r?i:null,"B",c=>void po(e,t,"a",c,n)),co(t.paneB,i,r?o:null,"A",c=>void po(e,t,"b",c,n))}function en(e,t){e.popover.hidden=!t,e.trigger.setAttribute("aria-expanded",String(t))}function pi(e){return!e.paneA.popover.hidden||!e.paneB.popover.hidden}function tn(e){en(e.paneA,!1),en(e.paneB,!1)}function lo(e,t,n,o){n.trigger.addEventListener("click",i=>{i.stopPropagation();const r=n.popover.hidden;ht(t),r&&(xe(e,t,o),en(n,!0))})}async function po(e,t,n,o,i){if((n==="a"?e.permalink.strategyA:e.permalink.strategyB)===o){tn(t);return}n==="a"?(e.permalink={...e.permalink,strategyA:o},le(t.paneA,o)):(e.permalink={...e.permalink,strategyB:o},le(t.paneB,o)),X(e.permalink),xe(e,t,i),tn(t),await i(),G(t.toast,`${n==="a"?"A":"B"}: ${ye[o]}`)}function uo(e,t){switch(e){case"cars":case"weightCapacity":return String(Math.round(t));case"maxSpeed":case"doorCycleSec":return t.toFixed(1)}}function Ac(e){switch(e){case"cars":return"Cars";case"maxSpeed":return"Max speed";case"weightCapacity":return"Capacity";case"doorCycleSec":return"Door cycle"}}function gt(e,t,n){let o=!1;for(const i of we){const r=n.tweakRows[i],c=e.tweakRanges[i],a=re(e,i,t),s=rn(e,i),l=sn(e,i,a);l&&(o=!0),r.value.textContent=uo(i,a),r.defaultV.textContent=uo(i,s),r.dec.disabled=a<=c.min+1e-9,r.inc.disabled=a>=c.max-1e-9,r.root.dataset.overridden=String(l),r.reset.hidden=!l;const u=Math.max(c.max-c.min,1e-9),p=Math.max(0,Math.min(1,(a-c.min)/u)),d=Math.max(0,Math.min(1,(s-c.min)/u));r.trackFill&&(r.trackFill.style.width=`${(p*100).toFixed(1)}%`),r.trackThumb&&(r.trackThumb.style.left=`${(p*100).toFixed(1)}%`),r.trackDefault&&(r.trackDefault.style.left=`${(d*100).toFixed(1)}%`)}n.tweakResetAllBtn.hidden=!o}function ui(e,t){e.tweakBtn.setAttribute("aria-expanded",t?"true":"false"),e.tweakPanel.hidden=!t}function un(e,t,n,o){const i=an(n,e.permalink.overrides),r={maxSpeed:i.maxSpeed,weightCapacityKg:i.weightCapacity,doorOpenTicks:i.doorOpenTicks,doorTransitionTicks:i.doorTransitionTicks},c=[e.paneA,e.paneB].filter(s=>s!==null),a=c.every(s=>s.sim.applyPhysicsLive(r));if(a)for(const s of c)s.renderer?.setPhysics(i.maxSpeed,i.acceleration,i.deceleration,i.weightCapacity);gt(n,e.permalink.overrides,t),a||o()}function Pc(e,t,n){return Math.min(n,Math.max(t,e))}function Lc(e,t,n){const o=Math.round((e-t)/n);return t+o*n}function Ve(e,t,n,o,i){const r=U(e.permalink.scenario),c=r.tweakRanges[n],a=re(r,n,e.permalink.overrides),s=Pc(a+o*c.step,c.min,c.max),l=Lc(s,c.min,c.step);$c(e,t,n,l,i)}function Bc(e,t,n,o){const i=U(e.permalink.scenario),r={...e.permalink.overrides};Reflect.deleteProperty(r,n),e.permalink={...e.permalink,overrides:r},X(e.permalink),n==="cars"?(o(),G(t.toast,"Cars reset")):(un(e,t,i,o),G(t.toast,`${Ac(n)} reset`))}async function Fc(e,t,n){const o=U(e.permalink.scenario),i=sn(o,"cars",re(o,"cars",e.permalink.overrides));e.permalink={...e.permalink,overrides:{}},X(e.permalink),i?await n():un(e,t,o,n),G(t.toast,"Parameters reset")}function $c(e,t,n,o,i){const r=U(e.permalink.scenario),c={...e.permalink.overrides,[n]:o};e.permalink={...e.permalink,overrides:To(r,c)},X(e.permalink),n==="cars"?i():un(e,t,r,i)}function Dc(e){return e&&e.__esModule&&Object.prototype.hasOwnProperty.call(e,"default")?e.default:e}function Oc(e){if(Object.prototype.hasOwnProperty.call(e,"__esModule"))return e;var t=e.default;if(typeof t=="function"){var n=function o(){return this instanceof o?Reflect.construct(t,arguments,this.constructor):t.apply(this,arguments)};n.prototype=t.prototype}else n={};return Object.defineProperty(n,"__esModule",{value:!0}),Object.keys(e).forEach(function(o){var i=Object.getOwnPropertyDescriptor(e,o);Object.defineProperty(n,o,i.get?i:{enumerable:!0,get:function(){return e[o]}})}),n}var Qe={exports:{}},Wc=Qe.exports,fo;function Hc(){return fo||(fo=1,(function(e){(function(t,n,o){function i(s){var l=this,u=a();l.next=function(){var p=2091639*l.s0+l.c*23283064365386963e-26;return l.s0=l.s1,l.s1=l.s2,l.s2=p-(l.c=p|0)},l.c=1,l.s0=u(" "),l.s1=u(" "),l.s2=u(" "),l.s0-=u(s),l.s0<0&&(l.s0+=1),l.s1-=u(s),l.s1<0&&(l.s1+=1),l.s2-=u(s),l.s2<0&&(l.s2+=1),u=null}function r(s,l){return l.c=s.c,l.s0=s.s0,l.s1=s.s1,l.s2=s.s2,l}function c(s,l){var u=new i(s),p=l&&l.state,d=u.next;return d.int32=function(){return u.next()*4294967296|0},d.double=function(){return d()+(d()*2097152|0)*11102230246251565e-32},d.quick=d,p&&(typeof p=="object"&&r(p,u),d.state=function(){return r(u,{})}),d}function a(){var s=4022871197,l=function(u){u=String(u);for(var p=0;p<u.length;p++){s+=u.charCodeAt(p);var d=.02519603282416938*s;s=d>>>0,d-=s,d*=s,s=d>>>0,d-=s,s+=d*4294967296}return(s>>>0)*23283064365386963e-26};return l}n&&n.exports?n.exports=c:this.alea=c})(Wc,e)})(Qe)),Qe.exports}var Je={exports:{}},Nc=Je.exports,ho;function qc(){return ho||(ho=1,(function(e){(function(t,n,o){function i(a){var s=this,l="";s.x=0,s.y=0,s.z=0,s.w=0,s.next=function(){var p=s.x^s.x<<11;return s.x=s.y,s.y=s.z,s.z=s.w,s.w^=s.w>>>19^p^p>>>8},a===(a|0)?s.x=a:l+=a;for(var u=0;u<l.length+64;u++)s.x^=l.charCodeAt(u)|0,s.next()}function r(a,s){return s.x=a.x,s.y=a.y,s.z=a.z,s.w=a.w,s}function c(a,s){var l=new i(a),u=s&&s.state,p=function(){return(l.next()>>>0)/4294967296};return p.double=function(){do var d=l.next()>>>11,f=(l.next()>>>0)/4294967296,g=(d+f)/(1<<21);while(g===0);return g},p.int32=l.next,p.quick=p,u&&(typeof u=="object"&&r(u,l),p.state=function(){return r(l,{})}),p}n&&n.exports?n.exports=c:this.xor128=c})(Nc,e)})(Je)),Je.exports}var Ze={exports:{}},Gc=Ze.exports,go;function Uc(){return go||(go=1,(function(e){(function(t,n,o){function i(a){var s=this,l="";s.next=function(){var p=s.x^s.x>>>2;return s.x=s.y,s.y=s.z,s.z=s.w,s.w=s.v,(s.d=s.d+362437|0)+(s.v=s.v^s.v<<4^(p^p<<1))|0},s.x=0,s.y=0,s.z=0,s.w=0,s.v=0,a===(a|0)?s.x=a:l+=a;for(var u=0;u<l.length+64;u++)s.x^=l.charCodeAt(u)|0,u==l.length&&(s.d=s.x<<10^s.x>>>4),s.next()}function r(a,s){return s.x=a.x,s.y=a.y,s.z=a.z,s.w=a.w,s.v=a.v,s.d=a.d,s}function c(a,s){var l=new i(a),u=s&&s.state,p=function(){return(l.next()>>>0)/4294967296};return p.double=function(){do var d=l.next()>>>11,f=(l.next()>>>0)/4294967296,g=(d+f)/(1<<21);while(g===0);return g},p.int32=l.next,p.quick=p,u&&(typeof u=="object"&&r(u,l),p.state=function(){return r(l,{})}),p}n&&n.exports?n.exports=c:this.xorwow=c})(Gc,e)})(Ze)),Ze.exports}var et={exports:{}},Xc=et.exports,mo;function zc(){return mo||(mo=1,(function(e){(function(t,n,o){function i(a){var s=this;s.next=function(){var u=s.x,p=s.i,d,f;return d=u[p],d^=d>>>7,f=d^d<<24,d=u[p+1&7],f^=d^d>>>10,d=u[p+3&7],f^=d^d>>>3,d=u[p+4&7],f^=d^d<<7,d=u[p+7&7],d=d^d<<13,f^=d^d<<9,u[p]=f,s.i=p+1&7,f};function l(u,p){var d,f=[];if(p===(p|0))f[0]=p;else for(p=""+p,d=0;d<p.length;++d)f[d&7]=f[d&7]<<15^p.charCodeAt(d)+f[d+1&7]<<13;for(;f.length<8;)f.push(0);for(d=0;d<8&&f[d]===0;++d);for(d==8?f[7]=-1:f[d],u.x=f,u.i=0,d=256;d>0;--d)u.next()}l(s,a)}function r(a,s){return s.x=a.x.slice(),s.i=a.i,s}function c(a,s){a==null&&(a=+new Date);var l=new i(a),u=s&&s.state,p=function(){return(l.next()>>>0)/4294967296};return p.double=function(){do var d=l.next()>>>11,f=(l.next()>>>0)/4294967296,g=(d+f)/(1<<21);while(g===0);return g},p.int32=l.next,p.quick=p,u&&(u.x&&r(u,l),p.state=function(){return r(l,{})}),p}n&&n.exports?n.exports=c:this.xorshift7=c})(Xc,e)})(et)),et.exports}var tt={exports:{}},jc=tt.exports,bo;function Vc(){return bo||(bo=1,(function(e){(function(t,n,o){function i(a){var s=this;s.next=function(){var u=s.w,p=s.X,d=s.i,f,g;return s.w=u=u+1640531527|0,g=p[d+34&127],f=p[d=d+1&127],g^=g<<13,f^=f<<17,g^=g>>>15,f^=f>>>12,g=p[d]=g^f,s.i=d,g+(u^u>>>16)|0};function l(u,p){var d,f,g,m,h,y=[],k=128;for(p===(p|0)?(f=p,p=null):(p=p+"\0",f=0,k=Math.max(k,p.length)),g=0,m=-32;m<k;++m)p&&(f^=p.charCodeAt((m+32)%p.length)),m===0&&(h=f),f^=f<<10,f^=f>>>15,f^=f<<4,f^=f>>>13,m>=0&&(h=h+1640531527|0,d=y[m&127]^=f+h,g=d==0?g+1:0);for(g>=128&&(y[(p&&p.length||0)&127]=-1),g=127,m=512;m>0;--m)f=y[g+34&127],d=y[g=g+1&127],f^=f<<13,d^=d<<17,f^=f>>>15,d^=d>>>12,y[g]=f^d;u.w=h,u.X=y,u.i=g}l(s,a)}function r(a,s){return s.i=a.i,s.w=a.w,s.X=a.X.slice(),s}function c(a,s){a==null&&(a=+new Date);var l=new i(a),u=s&&s.state,p=function(){return(l.next()>>>0)/4294967296};return p.double=function(){do var d=l.next()>>>11,f=(l.next()>>>0)/4294967296,g=(d+f)/(1<<21);while(g===0);return g},p.int32=l.next,p.quick=p,u&&(u.X&&r(u,l),p.state=function(){return r(l,{})}),p}n&&n.exports?n.exports=c:this.xor4096=c})(jc,e)})(tt)),tt.exports}var nt={exports:{}},Yc=nt.exports,vo;function Kc(){return vo||(vo=1,(function(e){(function(t,n,o){function i(a){var s=this,l="";s.next=function(){var p=s.b,d=s.c,f=s.d,g=s.a;return p=p<<25^p>>>7^d,d=d-f|0,f=f<<24^f>>>8^g,g=g-p|0,s.b=p=p<<20^p>>>12^d,s.c=d=d-f|0,s.d=f<<16^d>>>16^g,s.a=g-p|0},s.a=0,s.b=0,s.c=-1640531527,s.d=1367130551,a===Math.floor(a)?(s.a=a/4294967296|0,s.b=a|0):l+=a;for(var u=0;u<l.length+20;u++)s.b^=l.charCodeAt(u)|0,s.next()}function r(a,s){return s.a=a.a,s.b=a.b,s.c=a.c,s.d=a.d,s}function c(a,s){var l=new i(a),u=s&&s.state,p=function(){return(l.next()>>>0)/4294967296};return p.double=function(){do var d=l.next()>>>11,f=(l.next()>>>0)/4294967296,g=(d+f)/(1<<21);while(g===0);return g},p.int32=l.next,p.quick=p,u&&(typeof u=="object"&&r(u,l),p.state=function(){return r(l,{})}),p}n&&n.exports?n.exports=c:this.tychei=c})(Yc,e)})(nt)),nt.exports}var ot={exports:{}};const Qc={},Jc=Object.freeze(Object.defineProperty({__proto__:null,default:Qc},Symbol.toStringTag,{value:"Module"})),Zc=Oc(Jc);var el=ot.exports,yo;function tl(){return yo||(yo=1,(function(e){(function(t,n,o){var i=256,r=6,c=52,a="random",s=o.pow(i,r),l=o.pow(2,c),u=l*2,p=i-1,d;function f(b,S,E){var C=[];S=S==!0?{entropy:!0}:S||{};var _=y(h(S.entropy?[b,w(n)]:b??k(),3),C),R=new g(C),v=function(){for(var I=R.g(r),M=s,x=0;I<l;)I=(I+x)*i,M*=i,x=R.g(1);for(;I>=u;)I/=2,M/=2,x>>>=1;return(I+x)/M};return v.int32=function(){return R.g(4)|0},v.quick=function(){return R.g(4)/4294967296},v.double=v,y(w(R.S),n),(S.pass||E||function(I,M,x,B){return B&&(B.S&&m(B,R),I.state=function(){return m(R,{})}),x?(o[a]=I,M):I})(v,_,"global"in S?S.global:this==o,S.state)}function g(b){var S,E=b.length,C=this,_=0,R=C.i=C.j=0,v=C.S=[];for(E||(b=[E++]);_<i;)v[_]=_++;for(_=0;_<i;_++)v[_]=v[R=p&R+b[_%E]+(S=v[_])],v[R]=S;(C.g=function(I){for(var M,x=0,B=C.i,$=C.j,O=C.S;I--;)M=O[B=p&B+1],x=x*i+O[p&(O[B]=O[$=p&$+M])+(O[$]=M)];return C.i=B,C.j=$,x})(i)}function m(b,S){return S.i=b.i,S.j=b.j,S.S=b.S.slice(),S}function h(b,S){var E=[],C=typeof b,_;if(S&&C=="object")for(_ in b)try{E.push(h(b[_],S-1))}catch{}return E.length?E:C=="string"?b:b+"\0"}function y(b,S){for(var E=b+"",C,_=0;_<E.length;)S[p&_]=p&(C^=S[p&_]*19)+E.charCodeAt(_++);return w(S)}function k(){try{var b;return d&&(b=d.randomBytes)?b=b(i):(b=new Uint8Array(i),(t.crypto||t.msCrypto).getRandomValues(b)),w(b)}catch{var S=t.navigator,E=S&&S.plugins;return[+new Date,t,E,t.screen,w(n)]}}function w(b){return String.fromCharCode.apply(0,b)}if(y(o.random(),n),e.exports){e.exports=f;try{d=Zc}catch{}}else o["seed"+a]=f})(typeof self<"u"?self:el,[],Math)})(ot)),ot.exports}var Wt,So;function nl(){if(So)return Wt;So=1;var e=Hc(),t=qc(),n=Uc(),o=zc(),i=Vc(),r=Kc(),c=tl();return c.alea=e,c.xor128=t,c.xorwow=n,c.xorshift7=o,c.xor4096=i,c.tychei=r,Wt=c,Wt}var ol=nl();const il=Dc(ol),lt=["ability","able","aboard","about","above","accept","accident","according","account","accurate","acres","across","act","action","active","activity","actual","actually","add","addition","additional","adjective","adult","adventure","advice","affect","afraid","after","afternoon","again","against","age","ago","agree","ahead","aid","air","airplane","alike","alive","all","allow","almost","alone","along","aloud","alphabet","already","also","although","am","among","amount","ancient","angle","angry","animal","announced","another","answer","ants","any","anybody","anyone","anything","anyway","anywhere","apart","apartment","appearance","apple","applied","appropriate","are","area","arm","army","around","arrange","arrangement","arrive","arrow","art","article","as","aside","ask","asleep","at","ate","atmosphere","atom","atomic","attached","attack","attempt","attention","audience","author","automobile","available","average","avoid","aware","away","baby","back","bad","badly","bag","balance","ball","balloon","band","bank","bar","bare","bark","barn","base","baseball","basic","basis","basket","bat","battle","be","bean","bear","beat","beautiful","beauty","became","because","become","becoming","bee","been","before","began","beginning","begun","behavior","behind","being","believed","bell","belong","below","belt","bend","beneath","bent","beside","best","bet","better","between","beyond","bicycle","bigger","biggest","bill","birds","birth","birthday","bit","bite","black","blank","blanket","blew","blind","block","blood","blow","blue","board","boat","body","bone","book","border","born","both","bottle","bottom","bound","bow","bowl","box","boy","brain","branch","brass","brave","bread","break","breakfast","breath","breathe","breathing","breeze","brick","bridge","brief","bright","bring","broad","broke","broken","brother","brought","brown","brush","buffalo","build","building","built","buried","burn","burst","bus","bush","business","busy","but","butter","buy","by","cabin","cage","cake","call","calm","came","camera","camp","can","canal","cannot","cap","capital","captain","captured","car","carbon","card","care","careful","carefully","carried","carry","case","cast","castle","cat","catch","cattle","caught","cause","cave","cell","cent","center","central","century","certain","certainly","chain","chair","chamber","chance","change","changing","chapter","character","characteristic","charge","chart","check","cheese","chemical","chest","chicken","chief","child","children","choice","choose","chose","chosen","church","circle","circus","citizen","city","class","classroom","claws","clay","clean","clear","clearly","climate","climb","clock","close","closely","closer","cloth","clothes","clothing","cloud","club","coach","coal","coast","coat","coffee","cold","collect","college","colony","color","column","combination","combine","come","comfortable","coming","command","common","community","company","compare","compass","complete","completely","complex","composed","composition","compound","concerned","condition","congress","connected","consider","consist","consonant","constantly","construction","contain","continent","continued","contrast","control","conversation","cook","cookies","cool","copper","copy","corn","corner","correct","correctly","cost","cotton","could","count","country","couple","courage","course","court","cover","cow","cowboy","crack","cream","create","creature","crew","crop","cross","crowd","cry","cup","curious","current","curve","customs","cut","cutting","daily","damage","dance","danger","dangerous","dark","darkness","date","daughter","dawn","day","dead","deal","dear","death","decide","declared","deep","deeply","deer","definition","degree","depend","depth","describe","desert","design","desk","detail","determine","develop","development","diagram","diameter","did","die","differ","difference","different","difficult","difficulty","dig","dinner","direct","direction","directly","dirt","dirty","disappear","discover","discovery","discuss","discussion","disease","dish","distance","distant","divide","division","do","doctor","does","dog","doing","doll","dollar","done","donkey","door","dot","double","doubt","down","dozen","draw","drawn","dream","dress","drew","dried","drink","drive","driven","driver","driving","drop","dropped","drove","dry","duck","due","dug","dull","during","dust","duty","each","eager","ear","earlier","early","earn","earth","easier","easily","east","easy","eat","eaten","edge","education","effect","effort","egg","eight","either","electric","electricity","element","elephant","eleven","else","empty","end","enemy","energy","engine","engineer","enjoy","enough","enter","entire","entirely","environment","equal","equally","equator","equipment","escape","especially","essential","establish","even","evening","event","eventually","ever","every","everybody","everyone","everything","everywhere","evidence","exact","exactly","examine","example","excellent","except","exchange","excited","excitement","exciting","exclaimed","exercise","exist","expect","experience","experiment","explain","explanation","explore","express","expression","extra","eye","face","facing","fact","factor","factory","failed","fair","fairly","fall","fallen","familiar","family","famous","far","farm","farmer","farther","fast","fastened","faster","fat","father","favorite","fear","feathers","feature","fed","feed","feel","feet","fell","fellow","felt","fence","few","fewer","field","fierce","fifteen","fifth","fifty","fight","fighting","figure","fill","film","final","finally","find","fine","finest","finger","finish","fire","fireplace","firm","first","fish","five","fix","flag","flame","flat","flew","flies","flight","floating","floor","flow","flower","fly","fog","folks","follow","food","foot","football","for","force","foreign","forest","forget","forgot","forgotten","form","former","fort","forth","forty","forward","fought","found","four","fourth","fox","frame","free","freedom","frequently","fresh","friend","friendly","frighten","frog","from","front","frozen","fruit","fuel","full","fully","fun","function","funny","fur","furniture","further","future","gain","game","garage","garden","gas","gasoline","gate","gather","gave","general","generally","gentle","gently","get","getting","giant","gift","girl","give","given","giving","glad","glass","globe","go","goes","gold","golden","gone","good","goose","got","government","grabbed","grade","gradually","grain","grandfather","grandmother","graph","grass","gravity","gray","great","greater","greatest","greatly","green","grew","ground","group","grow","grown","growth","guard","guess","guide","gulf","gun","habit","had","hair","half","halfway","hall","hand","handle","handsome","hang","happen","happened","happily","happy","harbor","hard","harder","hardly","has","hat","have","having","hay","he","headed","heading","health","heard","hearing","heart","heat","heavy","height","held","hello","help","helpful","her","herd","here","herself","hidden","hide","high","higher","highest","highway","hill","him","himself","his","history","hit","hold","hole","hollow","home","honor","hope","horn","horse","hospital","hot","hour","house","how","however","huge","human","hundred","hung","hungry","hunt","hunter","hurried","hurry","hurt","husband","ice","idea","identity","if","ill","image","imagine","immediately","importance","important","impossible","improve","in","inch","include","including","income","increase","indeed","independent","indicate","individual","industrial","industry","influence","information","inside","instance","instant","instead","instrument","interest","interior","into","introduced","invented","involved","iron","is","island","it","its","itself","jack","jar","jet","job","join","joined","journey","joy","judge","jump","jungle","just","keep","kept","key","kids","kill","kind","kitchen","knew","knife","know","knowledge","known","label","labor","lack","lady","laid","lake","lamp","land","language","large","larger","largest","last","late","later","laugh","law","lay","layers","lead","leader","leaf","learn","least","leather","leave","leaving","led","left","leg","length","lesson","let","letter","level","library","lie","life","lift","light","like","likely","limited","line","lion","lips","liquid","list","listen","little","live","living","load","local","locate","location","log","lonely","long","longer","look","loose","lose","loss","lost","lot","loud","love","lovely","low","lower","luck","lucky","lunch","lungs","lying","machine","machinery","mad","made","magic","magnet","mail","main","mainly","major","make","making","man","managed","manner","manufacturing","many","map","mark","market","married","mass","massage","master","material","mathematics","matter","may","maybe","me","meal","mean","means","meant","measure","meat","medicine","meet","melted","member","memory","men","mental","merely","met","metal","method","mice","middle","might","mighty","mile","military","milk","mill","mind","mine","minerals","minute","mirror","missing","mission","mistake","mix","mixture","model","modern","molecular","moment","money","monkey","month","mood","moon","more","morning","most","mostly","mother","motion","motor","mountain","mouse","mouth","move","movement","movie","moving","mud","muscle","music","musical","must","my","myself","mysterious","nails","name","nation","national","native","natural","naturally","nature","near","nearby","nearer","nearest","nearly","necessary","neck","needed","needle","needs","negative","neighbor","neighborhood","nervous","nest","never","new","news","newspaper","next","nice","night","nine","no","nobody","nodded","noise","none","noon","nor","north","nose","not","note","noted","nothing","notice","noun","now","number","numeral","nuts","object","observe","obtain","occasionally","occur","ocean","of","off","offer","office","officer","official","oil","old","older","oldest","on","once","one","only","onto","open","operation","opinion","opportunity","opposite","or","orange","orbit","order","ordinary","organization","organized","origin","original","other","ought","our","ourselves","out","outer","outline","outside","over","own","owner","oxygen","pack","package","page","paid","pain","paint","pair","palace","pale","pan","paper","paragraph","parallel","parent","park","part","particles","particular","particularly","partly","parts","party","pass","passage","past","path","pattern","pay","peace","pen","pencil","people","per","percent","perfect","perfectly","perhaps","period","person","personal","pet","phrase","physical","piano","pick","picture","pictured","pie","piece","pig","pile","pilot","pine","pink","pipe","pitch","place","plain","plan","plane","planet","planned","planning","plant","plastic","plate","plates","play","pleasant","please","pleasure","plenty","plural","plus","pocket","poem","poet","poetry","point","pole","police","policeman","political","pond","pony","pool","poor","popular","population","porch","port","position","positive","possible","possibly","post","pot","potatoes","pound","pour","powder","power","powerful","practical","practice","prepare","present","president","press","pressure","pretty","prevent","previous","price","pride","primitive","principal","principle","printed","private","prize","probably","problem","process","produce","product","production","program","progress","promised","proper","properly","property","protection","proud","prove","provide","public","pull","pupil","pure","purple","purpose","push","put","putting","quarter","queen","question","quick","quickly","quiet","quietly","quite","rabbit","race","radio","railroad","rain","raise","ran","ranch","range","rapidly","rate","rather","raw","rays","reach","read","reader","ready","real","realize","rear","reason","recall","receive","recent","recently","recognize","record","red","refer","refused","region","regular","related","relationship","religious","remain","remarkable","remember","remove","repeat","replace","replied","report","represent","require","research","respect","rest","result","return","review","rhyme","rhythm","rice","rich","ride","riding","right","ring","rise","rising","river","road","roar","rock","rocket","rocky","rod","roll","roof","room","root","rope","rose","rough","round","route","row","rubbed","rubber","rule","ruler","run","running","rush","sad","saddle","safe","safety","said","sail","sale","salmon","salt","same","sand","sang","sat","satellites","satisfied","save","saved","saw","say","scale","scared","scene","school","science","scientific","scientist","score","screen","sea","search","season","seat","second","secret","section","see","seed","seeing","seems","seen","seldom","select","selection","sell","send","sense","sent","sentence","separate","series","serious","serve","service","sets","setting","settle","settlers","seven","several","shade","shadow","shake","shaking","shall","shallow","shape","share","sharp","she","sheep","sheet","shelf","shells","shelter","shine","shinning","ship","shirt","shoe","shoot","shop","shore","short","shorter","shot","should","shoulder","shout","show","shown","shut","sick","sides","sight","sign","signal","silence","silent","silk","silly","silver","similar","simple","simplest","simply","since","sing","single","sink","sister","sit","sitting","situation","six","size","skill","skin","sky","slabs","slave","sleep","slept","slide","slight","slightly","slip","slipped","slope","slow","slowly","small","smaller","smallest","smell","smile","smoke","smooth","snake","snow","so","soap","social","society","soft","softly","soil","solar","sold","soldier","solid","solution","solve","some","somebody","somehow","someone","something","sometime","somewhere","son","song","soon","sort","sound","source","south","southern","space","speak","special","species","specific","speech","speed","spell","spend","spent","spider","spin","spirit","spite","split","spoken","sport","spread","spring","square","stage","stairs","stand","standard","star","stared","start","state","statement","station","stay","steady","steam","steel","steep","stems","step","stepped","stick","stiff","still","stock","stomach","stone","stood","stop","stopped","store","storm","story","stove","straight","strange","stranger","straw","stream","street","strength","stretch","strike","string","strip","strong","stronger","struck","structure","struggle","stuck","student","studied","studying","subject","substance","success","successful","such","sudden","suddenly","sugar","suggest","suit","sum","summer","sun","sunlight","supper","supply","support","suppose","sure","surface","surprise","surrounded","swam","sweet","swept","swim","swimming","swing","swung","syllable","symbol","system","table","tail","take","taken","tales","talk","tall","tank","tape","task","taste","taught","tax","tea","teach","teacher","team","tears","teeth","telephone","television","tell","temperature","ten","tent","term","terrible","test","than","thank","that","thee","them","themselves","then","theory","there","therefore","these","they","thick","thin","thing","think","third","thirty","this","those","thou","though","thought","thousand","thread","three","threw","throat","through","throughout","throw","thrown","thumb","thus","thy","tide","tie","tight","tightly","till","time","tin","tiny","tip","tired","title","to","tobacco","today","together","told","tomorrow","tone","tongue","tonight","too","took","tool","top","topic","torn","total","touch","toward","tower","town","toy","trace","track","trade","traffic","trail","train","transportation","trap","travel","treated","tree","triangle","tribe","trick","tried","trip","troops","tropical","trouble","truck","trunk","truth","try","tube","tune","turn","twelve","twenty","twice","two","type","typical","uncle","under","underline","understanding","unhappy","union","unit","universe","unknown","unless","until","unusual","up","upon","upper","upward","us","use","useful","using","usual","usually","valley","valuable","value","vapor","variety","various","vast","vegetable","verb","vertical","very","vessels","victory","view","village","visit","visitor","voice","volume","vote","vowel","voyage","wagon","wait","walk","wall","want","war","warm","warn","was","wash","waste","watch","water","wave","way","we","weak","wealth","wear","weather","week","weigh","weight","welcome","well","went","were","west","western","wet","whale","what","whatever","wheat","wheel","when","whenever","where","wherever","whether","which","while","whispered","whistle","white","who","whole","whom","whose","why","wide","widely","wife","wild","will","willing","win","wind","window","wing","winter","wire","wise","wish","with","within","without","wolf","women","won","wonder","wonderful","wood","wooden","wool","word","wore","work","worker","world","worried","worry","worse","worth","would","wrapped","write","writer","writing","written","wrong","wrote","yard","year","yellow","yes","yesterday","yet","you","young","younger","your","yourself","youth","zero","zebra","zipper","zoo","zulu"],Ht=lt.reduce((e,t)=>t.length<e.length?t:e).length,Nt=lt.reduce((e,t)=>t.length>e.length?t:e).length;function rl(e){const t=e?.seed?new il(e.seed):null,{minLength:n,maxLength:o,...i}=e||{};function r(){let f=typeof n!="number"?Ht:a(n);const g=typeof o!="number"?Nt:a(o);f>g&&(f=g);let m=!1,h;for(;!m;)h=c(),m=h.length<=g&&h.length>=f;return h}function c(){return lt[s(lt.length)]}function a(f){return f<Ht&&(f=Ht),f>Nt&&(f=Nt),f}function s(f){const g=t?t():Math.random();return Math.floor(g*f)}if(e===void 0)return r();if(typeof e=="number")e={exactly:e};else if(Object.keys(i).length===0)return r();e.exactly&&(e.min=e.exactly,e.max=e.exactly),typeof e.wordsPerString!="number"&&(e.wordsPerString=1),typeof e.formatter!="function"&&(e.formatter=f=>f),typeof e.separator!="string"&&(e.separator=" ");const l=e.min+s(e.max+1-e.min);let u=[],p="",d=0;for(let f=0;f<l*e.wordsPerString;f++)d===e.wordsPerString-1?p+=e.formatter(r(),d):p+=e.formatter(r(),d)+e.separator,d++,(f+1)%e.wordsPerString===0&&(u.push(p),p="",d=0);return typeof e.join=="string"&&(u=u.join(e.join)),u}const nn="LoopSchedule",sl="Fixed-headway timetable on a one-way loop.",fi=e=>`${e}×`,hi=e=>`${e.toFixed(1)}×`;function gi(){const e=rl({exactly:1,minLength:3,maxLength:8});return Array.isArray(e)?e[0]??"seed":e}function fn(e,t){const n=t.airport!==void 0;e.compareToggle.disabled=n,e.paneA.trigger.disabled=n,e.paneB.trigger.disabled=n,e.paneA.repoTrigger.disabled=n,e.paneB.repoTrigger.disabled=n;for(const o of[e.paneA,e.paneB]){const i=o.repoTrigger.closest(".pane-section");i instanceof HTMLElement&&(i.hidden=n),n&&(o.name.textContent=nn,o.desc.textContent=sl)}return n&&(e.compareToggle.checked=!1,e.layout.dataset.mode="single"),n}function al(e,t){const n=U(e.scenario);t.seedInput.value=e.seed,t.speedInput.value=String(e.speed),t.speedLabel.textContent=fi(e.speed),t.intensityInput.value=String(e.intensity),t.intensityLabel.textContent=hi(e.intensity),le(t.paneA,e.strategyA),le(t.paneB,e.strategyB),ce(t.paneA,e.repositionA),ce(t.paneB,e.repositionB),Fo(t,e.scenario),fn(t,n)?e.compare=!1:(t.compareToggle.checked=e.compare,t.layout.dataset.mode=e.compare?"compare":"single"),Object.keys(e.overrides).length>0&&ui(t,!0),gt(n,e.overrides,t)}function Ae(e,t){const n=!e.shortcutSheet.hidden;t!==n&&(e.shortcutSheet.hidden=!t,t?e.shortcutSheetClose.focus():e.shortcutsBtn.focus())}function mi(e,t){const n=e.traffic.phases().length>0;t.phaseStrip&&(t.phaseStrip.hidden=!n);const o=t.phaseLabel;if(!o)return;const i=n&&e.traffic.currentPhaseLabel()||"—";o.textContent!==i&&(o.textContent=i)}function bi(e,t){if(!t.phaseProgress)return;const o=`${Math.round(e.traffic.progressInPhase()*1e3)/10}%`;t.phaseProgress.style.width!==o&&(t.phaseProgress.style.width=o)}function cl(e){if(e.length<2)return{d:"M 0 13 L 100 13",lastX:100,lastY:13};let t=e[0]??0,n=e[0]??0;for(let s=1;s<e.length;s++){const l=e[s];l!==void 0&&(l<t&&(t=l),l>n&&(n=l))}const o=n-t,i=e.length;let r="",c=0,a=7;for(let s=0;s<i;s++){const l=s/(i-1)*100,u=o>0?13-((e[s]??0)-t)/o*12:7;r+=`${s===0?"M":"L"} ${l.toFixed(2)} ${u.toFixed(2)} `,c=l,a=u}return{d:r.trim(),lastX:c,lastY:a}}const qt="http://www.w3.org/2000/svg",on=[["wait avg","avg_wait_s"],["wait max","max_wait_s"],["delivered","delivered"],["abandoned","abandoned"],["util","utilization"]];function ll(e,t){switch(t){case"avg_wait_s":return`${e.avg_wait_s.toFixed(1)} s`;case"max_wait_s":return`${e.max_wait_s.toFixed(1)} s`;case"delivered":return String(e.delivered);case"abandoned":return String(e.abandoned);case"utilization":return`${(e.utilization*100).toFixed(0)}%`}}function dl(e,t,n){const o=wo(e,n),i=wo(t,n),r=o-i,c=r>0?"▴":"▾",a=r>0?"+":r<0?"−":"",s=Math.abs(r);switch(n){case"avg_wait_s":case"max_wait_s":return`${c} ${a}${s.toFixed(1)} s`;case"delivered":case"abandoned":return`${c} ${a}${s.toFixed(0)}`;case"utilization":return`${c} ${a}${(s*100).toFixed(0)}%`}}function wo(e,t){switch(t){case"avg_wait_s":return e.avg_wait_s;case"max_wait_s":return e.max_wait_s;case"delivered":return e.delivered;case"abandoned":return e.abandoned;case"utilization":return e.utilization}}function pl(e,t){const n=(f,g,m,h)=>Math.abs(f-g)<m?["tie","tie"]:(h?f>g:f<g)?["win","lose"]:["lose","win"],[o,i]=n(e.avg_wait_s,t.avg_wait_s,.05,!1),[r,c]=n(e.max_wait_s,t.max_wait_s,.05,!1),[a,s]=n(e.delivered,t.delivered,.5,!0),[l,u]=n(e.abandoned,t.abandoned,.5,!1),[p,d]=n(e.utilization,t.utilization,.005,!0);return{a:{avg_wait_s:o,max_wait_s:r,delivered:a,abandoned:l,utilization:p},b:{avg_wait_s:i,max_wait_s:c,delivered:s,abandoned:u,utilization:d}}}function ko(e){const t=document.createDocumentFragment();for(const[n]of on){const o=ie("div","metric-row"),i=document.createElementNS(qt,"svg");i.classList.add("metric-spark"),i.setAttribute("viewBox","0 0 100 14"),i.setAttribute("preserveAspectRatio","none"),i.appendChild(document.createElementNS(qt,"path"));const r=document.createElementNS(qt,"circle");r.classList.add("metric-spark-dot"),r.setAttribute("r","1.4"),i.appendChild(r),o.append(ie("span","metric-k",n),ie("span","metric-v"),ie("span","metric-d"),i),t.appendChild(o)}e.replaceChildren(t)}function Gt(e,t,n,o,i){const r=e.children;for(let c=0;c<on.length;c++){const a=r[c];if(!a)continue;const s=on[c];if(!s)continue;const l=s[1],u=n?n[l]:"";a.dataset.verdict!==u&&(a.dataset.verdict=u);const p=a.children[1],d=ll(t,l);p.textContent!==d&&(p.textContent=d);const f=a.children[2],m=i!==null&&u!=="tie"&&u!==""?dl(t,i,l):"";f.textContent!==m&&(f.textContent=m);const h=a.children[3],y=h.firstElementChild,k=h.children[1],w=cl(o[l]);y.getAttribute("d")!==w.d&&y.setAttribute("d",w.d);const b=w.lastX.toFixed(2),S=w.lastY.toFixed(2);k.getAttribute("cx")!==b&&k.setAttribute("cx",b),k.getAttribute("cy")!==S&&k.setAttribute("cy",S)}}const ul=200;function vi(e,t){e.traffic.setPhases(t.phases),e.traffic.setIntensity(e.permalink.intensity),e.traffic.setPatienceTicks(t.abandonAfterSec?Math.round(t.abandonAfterSec*60):0)}async function oe(e,t){const n=++e.initToken;t.loader.classList.add("show");const o=U(e.permalink.scenario);e.traffic=new Oo(Po(e.permalink.seed)),vi(e,o),Te(e.paneA),Te(e.paneB),e.paneA=null,e.paneB=null;try{const i=await Un(t.paneA,e.permalink.strategyA,e.permalink.repositionA,o,e.permalink.overrides);le(t.paneA,e.permalink.strategyA),ce(t.paneA,e.permalink.repositionA),ko(t.paneA.metrics);let r=null;if(e.permalink.compare)try{r=await Un(t.paneB,e.permalink.strategyB,e.permalink.repositionB,o,e.permalink.overrides),le(t.paneB,e.permalink.strategyB),ce(t.paneB,e.permalink.repositionB),ko(t.paneB.metrics)}catch(c){throw Te(i),c}if(n!==e.initToken){Te(i),Te(r);return}e.paneA=i,e.paneB=r,e.seeding=o.seedSpawns>0?{remaining:o.seedSpawns}:null,mi(e,t),bi(e,t),gt(o,e.permalink.overrides,t)}catch(i){throw n===e.initToken&&G(t.toast,`Init failed: ${i.message}`),i}finally{n===e.initToken&&t.loader.classList.remove("show")}}function fl(e){if(!e.seeding||!e.paneA)return;const t=e.paneA.sim.snapshot(),n=4/60;for(let o=0;o<ul&&e.seeding.remaining>0;o++){const i=e.traffic.drainSpawns(t,n);for(const r of i)if(ni(e,c=>{const a=c.sim.spawnRider(r.originStopId,r.destStopId,r.weight,r.patienceTicks);a.kind==="err"&&console.warn(`spawnRider failed (seed): ${a.error}`)}),e.seeding.remaining-=1,e.seeding.remaining<=0)break}e.seeding.remaining<=0&&(vi(e,U(e.permalink.scenario)),e.seeding=null)}function hl(e,t){const n=()=>oe(e,t),o={renderPaneStrategyInfo:le,renderPaneRepositionInfo:ce,refreshStrategyPopovers:()=>{xe(e,t,n),Me(e,t,n)},renderTweakPanel:()=>{const r=U(e.permalink.scenario);gt(r,e.permalink.overrides,t)},applyGating:r=>fn(t,r)};t.scenarioCards.addEventListener("click",r=>{const c=r.target;if(!(c instanceof HTMLElement))return;const a=c.closest(".scenario-card");if(!a)return;const s=a.dataset.scenarioId;!s||s===e.permalink.scenario||$o(e,t,s,n,o)}),lo(e,t,t.paneA,n),lo(e,t,t.paneB,n),so(e,t,t.paneA,n),so(e,t,t.paneB,n),xe(e,t,n),Me(e,t,n),t.compareToggle.addEventListener("change",()=>{e.permalink={...e.permalink,compare:t.compareToggle.checked},X(e.permalink),t.layout.dataset.mode=e.permalink.compare?"compare":"single",xe(e,t,n),Me(e,t,n),oe(e,t).then(()=>{G(t.toast,e.permalink.compare?"Compare on":"Compare off")})}),t.seedInput.addEventListener("change",()=>{const r=t.seedInput.value.trim()||N.seed;t.seedInput.value=r,r!==e.permalink.seed&&(e.permalink={...e.permalink,seed:r},X(e.permalink),oe(e,t))}),t.seedShuffleBtn.addEventListener("click",()=>{const r=gi();t.seedInput.value=r,e.permalink={...e.permalink,seed:r},X(e.permalink),oe(e,t).then(()=>{G(t.toast,`Seed: ${r}`)})}),t.speedInput.addEventListener("input",()=>{const r=Number(t.speedInput.value);e.permalink={...e.permalink,speed:r},t.speedLabel.textContent=fi(r)}),t.speedInput.addEventListener("change",()=>{X(e.permalink)}),t.intensityInput.addEventListener("input",()=>{const r=Number(t.intensityInput.value);e.permalink={...e.permalink,intensity:r},e.traffic.setIntensity(r),t.intensityLabel.textContent=hi(r)}),t.intensityInput.addEventListener("change",()=>{X(e.permalink)});const i=()=>{const r=e.running?"Pause":"Play";t.playBtn.dataset.state=e.running?"running":"paused",t.playBtn.setAttribute("aria-label",r),t.playBtn.title=r};i(),t.playBtn.addEventListener("click",()=>{e.running=!e.running,i()}),t.resetBtn.addEventListener("click",()=>{oe(e,t),G(t.toast,"Reset")}),t.tweakBtn.addEventListener("click",()=>{const r=t.tweakBtn.getAttribute("aria-expanded")!=="true";ui(t,r)});for(const r of we){const c=t.tweakRows[r];Sn(c.dec,()=>{Ve(e,t,r,-1,n)}),Sn(c.inc,()=>{Ve(e,t,r,1,n)}),c.reset.addEventListener("click",()=>{Bc(e,t,r,n)}),c.root.addEventListener("keydown",a=>{a.key==="ArrowUp"||a.key==="ArrowRight"?(a.preventDefault(),Ve(e,t,r,1,n)):(a.key==="ArrowDown"||a.key==="ArrowLeft")&&(a.preventDefault(),Ve(e,t,r,-1,n))})}t.tweakResetAllBtn.addEventListener("click",()=>{Fc(e,t,n)}),t.shareBtn.addEventListener("click",()=>{const r=Ao(e.permalink),c=`${window.location.origin}${window.location.pathname}${r}`;window.history.replaceState(null,"",r),navigator.clipboard.writeText(c).then(()=>{G(t.toast,"Permalink copied")},()=>{G(t.toast,"Permalink copied")})}),t.shortcutsBtn.addEventListener("click",()=>{Ae(t,t.shortcutSheet.hidden)}),t.shortcutSheetClose.addEventListener("click",()=>{Ae(t,!1)}),t.shortcutSheet.addEventListener("click",r=>{r.target===t.shortcutSheet&&Ae(t,!1)}),gl(e,t,o),xc(t)}function gl(e,t,n){window.addEventListener("keydown",o=>{if(e.permalink.mode==="quest")return;if(o.target instanceof HTMLElement){const r=o.target.tagName;if(r==="INPUT"||r==="TEXTAREA"||r==="SELECT"||o.target.isContentEditable||o.target.closest(".monaco-editor"))return}if(o.metaKey||o.ctrlKey||o.altKey)return;switch(o.key){case" ":{o.preventDefault(),t.playBtn.click();return}case"r":case"R":{o.preventDefault(),t.resetBtn.click();return}case"c":case"C":{o.preventDefault(),t.compareToggle.click();return}case"s":case"S":{o.preventDefault(),t.shareBtn.click();return}case"t":case"T":{o.preventDefault(),t.tweakBtn.click();return}case"?":case"/":{o.preventDefault(),Ae(t,t.shortcutSheet.hidden);return}case"Escape":{if(pi(t)||di(t)){o.preventDefault(),ht(t);return}t.shortcutSheet.hidden||(o.preventDefault(),Ae(t,!1));return}}const i=Number(o.key);if(Number.isInteger(i)&&i>=1&&i<=Le.length){const r=Le[i-1];if(!r)return;r.id!==e.permalink.scenario&&(o.preventDefault(),$o(e,t,r.id,()=>oe(e,t),n))}})}const Ye="elevator-core playground",Ut="In-browser playground for elevator-core: a deterministic, engine-agnostic Rust simulation library for Bevy, Unity, Godot, and the browser.";function _o(e){Ii(ml(e))}function ml(e){if(e.mode==="quest")return{title:`Quest curriculum — ${Ye}`,description:"Write a TypeScript dispatch controller and watch it drive the cars. A 15-stage curriculum that teaches the elevator-core API one primitive at a time."};const t=U(e.scenario),n=t.label;if(t.airport!==void 0){const l=`${n}: ${nn} dispatch — ${Ye}`,u=`Watch ${nn} dispatch handle live rider traffic on the ${n.toLowerCase()} scenario. ${Ut}`;return{title:l,description:u}}const o=ye[e.strategyA],i=ye[e.strategyB],r=Be[e.repositionA],c=Be[e.repositionB];if(e.compare){const l=`${n}: ${o} vs ${i} — ${Ye}`,u=`Compare ${o} (parking: ${r}) against ${i} (parking: ${c}) dispatch on the ${n.toLowerCase()} scenario. ${Ut}`;return{title:l,description:u}}const a=`${n}: ${o} dispatch — ${Ye}`,s=`Watch ${o} dispatch (parking: ${r}) handle live rider traffic on the ${n.toLowerCase()} scenario. ${Ut}`;return{title:a,description:s}}function Co(e,t){e.sim.step(t);const n=e.sim.drainEvents();if(n.length===0)return null;const o=e.sim.snapshot();ta(e,n,o);const i=new Map;for(const r of o.cars)i.set(r.id,r.line);for(const r of n)if(r.kind==="elevator-assigned"){const c=i.get(r.elevator);c!==void 0&&e.renderer.pushAssignment(r.stop,r.elevator,c)}else r.kind==="rider-abandoned"&&e.renderer.pushAbandon(r.stop);return o}function bl(e){const t=e.paneA;if(!t?.latestMetrics)return;const n=e.paneB;if(n?.latestMetrics){const o=pl(t.latestMetrics,n.latestMetrics);Gt(t.metricsEl,t.latestMetrics,o.a,t.metricHistory,n.latestMetrics),Gt(n.metricsEl,n.latestMetrics,o.b,n.metricHistory,t.latestMetrics)}else Gt(t.metricsEl,t.latestMetrics,null,t.metricHistory,null);zn(t),n&&zn(n)}function vl(e,t){let n=0;const o=()=>{const i=e.paneA,r=e.paneB,c=i!==null&&(!e.permalink.compare||r!==null);if(e.running&&e.ready&&c){const a=e.permalink.speed;let s=Co(i,a);r&&Co(r,a),e.seeding&&(fl(e),s=null);const l=a*i.sim.dt;let u=[];if(!e.seeding){const g=s??i.sim.snapshot();u=e.traffic.drainSpawns(g,l),s=g}for(const g of u)ni(e,m=>{const h=m.sim.spawnRider(g.originStopId,g.destStopId,g.weight,g.patienceTicks);h.kind==="err"&&console.warn(`spawnRider failed: ${h.error}`)});const p=e.permalink.speed,d=e.traffic.currentPhaseRatio(),f=u.length>0||s===null?i.sim.snapshot():s;Xn(i,f,p,d),r&&Xn(r,r.sim.snapshot(),p,d),bl(e),(n+=1)%4===0&&(mi(e,t),bi(e,t))}requestAnimationFrame(o)};requestAnimationFrame(o)}async function yl(){Do().catch(()=>{});const t=ia(),n=new URLSearchParams(window.location.search).has("k"),o={...N,...Qi(window.location.search)};if(!n){o.seed=gi();const s=new URL(window.location.href);s.searchParams.set("k",o.seed),window.history.replaceState(null,"",s.toString())}ir(o);const i=U(o.scenario),r=new URLSearchParams(window.location.search);i.defaultReposition!==void 0&&(r.has("pa")||(o.repositionA=i.defaultReposition),r.has("pb")||(o.repositionB=i.defaultReposition)),!r.has("c")&&typeof window.matchMedia=="function"&&window.matchMedia("(max-width: 767px) and (orientation: portrait)").matches&&(o.compare=!1),o.overrides=To(i,o.overrides),ar(o.mode),cr(o.mode),al(o,t);const c=fr(t.toast);c(o.scenario),En(s=>{c(s.scenario)});const a={running:!0,ready:!1,permalink:o,paneA:null,paneB:null,traffic:new Oo(Po(o.seed)),initToken:0,seeding:null};hl(a,t),En(_o),_o(o),Ei(),await oe(a,t),fn(t,i),a.ready=!0,vl(a,t),a.permalink.mode==="quest"&&await Mc(a,t.toast)}yl();export{at as _};
