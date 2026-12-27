const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./editor.main-CJtNOZwl.js","./editor-CiRpT3TV.css"])))=>i.map(i=>d[i]);
(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))o(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const c of r.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&o(c)}).observe(document,{childList:!0,subtree:!0});function n(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function o(i){if(i.ep)return;i.ep=!0;const r=n(i);fetch(i.href,r)}})();function ie(e,t,n){const o=document.createElement(e);return o.className=t,n!==void 0&&(o.textContent=n),o}let bn=0;function N(e,t){e.textContent=t,e.classList.add("show"),window.clearTimeout(bn),bn=window.setTimeout(()=>{e.classList.remove("show")},1600)}function vn(e,t){let i=0,r=0;const c=()=>{i&&window.clearTimeout(i),r&&window.clearInterval(r),i=0,r=0};e.addEventListener("pointerdown",a=>{e.disabled||(a.preventDefault(),t(),i=window.setTimeout(()=>{r=window.setInterval(()=>{if(e.disabled){c();return}t()},70)},380))}),e.addEventListener("pointerup",c),e.addEventListener("pointerleave",c),e.addEventListener("pointercancel",c),e.addEventListener("blur",c),e.addEventListener("click",a=>{a.pointerType||t()})}function Ei(){document.getElementById("seo-fallback")?.remove()}function Ii(e){document.title!==e.title&&(document.title=e.title),ke('meta[name="description"]',"content",e.description),ke('meta[property="og:title"]',"content",e.title),ke('meta[property="og:description"]',"content",e.description),ke('meta[name="twitter:title"]',"content",e.title),ke('meta[name="twitter:description"]',"content",e.description)}function ke(e,t,n){const o=document.querySelector(e);o&&o.getAttribute(t)!==n&&o.setAttribute(t,n)}function re(e,t,n){const o=nn(e,t),i=n[t];if(i===void 0||!Number.isFinite(i))return o;const r=e.tweakRanges[t];return Eo(i,r.min,r.max)}function nn(e,t){const n=e.elevatorDefaults;switch(t){case"cars":return e.defaultCars;case"maxSpeed":return n.maxSpeed;case"weightCapacity":return n.weightCapacity;case"doorCycleSec":return To(n.doorOpenTicks,n.doorTransitionTicks)}}function on(e,t,n){const o=nn(e,t),i=e.tweakRanges[t].step/2;return Math.abs(n-o)>i}function Co(e,t){const n={};for(const o of Se){const i=t[o];i!==void 0&&on(e,o,i)&&(n[o]=i)}return n}const Se=["cars","maxSpeed","weightCapacity","doorCycleSec"];function Ri(e,t){const{doorOpenTicks:n,doorTransitionTicks:o}=e.elevatorDefaults,i=To(n,o),r=Eo(n/(i*ot),.1,.9),c=Math.max(2,Math.round(t*ot)),a=Math.max(1,Math.round(c*r)),s=Math.max(1,Math.round((c-a)/2));return{openTicks:a,transitionTicks:s}}function To(e,t){return(e+2*t)/ot}function rn(e,t){const n=e.elevatorDefaults,o=re(e,"maxSpeed",t),i=re(e,"weightCapacity",t),r=re(e,"doorCycleSec",t),{openTicks:c,transitionTicks:a}=Ri(e,r);return{...n,maxSpeed:o,weightCapacity:i,doorOpenTicks:c,doorTransitionTicks:a}}function Mi(e,t){if(e<1||t<1)return[];const n=[];for(let o=0;o<t;o+=1)n.push(Math.min(e-1,Math.floor(o*e/t)));return n}function xi(e,t){const n=e.tweakRanges.cars;if(n.min===n.max)return e.ron;const o=Math.round(re(e,"cars",t)),i=rn(e,t),r=Mi(e.stops.length,o),c=e.stops.map((s,l)=>`        StopConfig(id: StopId(${l}), name: ${Ut(s.name)}, position: ${V(s.positionM)}),`).join(`
`),a=r.map((s,l)=>Pi(l,i,s,Ai(l,o))).join(`
`);return`SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: ${Ut(e.buildingName)},
        stops: [
${c}
        ],
    ),
    elevators: [
${a}
    ],
    simulation: SimulationParams(ticks_per_second: ${V(ot)}),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: ${e.passengerMeanIntervalTicks},
        weight_range: (${V(e.passengerWeightRange[0])}, ${V(e.passengerWeightRange[1])}),
    ),
)`}const ot=60;function Eo(e,t,n){return Math.min(n,Math.max(t,e))}function Ai(e,t){return t>=3?`Car ${String.fromCharCode(65+e)}`:`Car ${e+1}`}function Pi(e,t,n,o){const i=t.bypassLoadUpPct!==void 0?`
            bypass_load_up_pct: Some(${V(t.bypassLoadUpPct)}),`:"",r=t.bypassLoadDownPct!==void 0?`
            bypass_load_down_pct: Some(${V(t.bypassLoadDownPct)}),`:"";return`        ElevatorConfig(
            id: ${e}, name: ${Ut(o)},
            max_speed: ${V(t.maxSpeed)}, acceleration: ${V(t.acceleration)}, deceleration: ${V(t.deceleration)},
            weight_capacity: ${V(t.weightCapacity)},
            starting_stop: StopId(${n}),
            door_open_ticks: ${t.doorOpenTicks}, door_transition_ticks: ${t.doorTransitionTicks},${i}${r}
        ),`}function Ut(e){if(/[\\"\n]/.test(e))throw new Error(`scenario name contains illegal RON character: ${JSON.stringify(e)}`);return`"${e}"`}function V(e){return Number.isInteger(e)?`${e}.0`:String(e)}const Io={cars:{min:1,max:6,step:1},maxSpeed:{min:.5,max:12,step:.5},weightCapacity:{min:200,max:2500,step:100},doorCycleSec:{min:2,max:12,step:.5}};function Ge(e){return Array.from({length:e},()=>1)}const he=5,Li=[{name:"Keynote lets out",durationSec:45,ridersPerMin:110,originWeights:Array.from({length:he},(e,t)=>t===he-1?8:1),destWeights:[5,2,1,1,0]},{name:"Crowd thins out",durationSec:90,ridersPerMin:18,originWeights:Ge(he),destWeights:Ge(he)},{name:"Quiet between talks",durationSec:135,ridersPerMin:4,originWeights:Ge(he),destWeights:Ge(he)}],Bi={id:"convention-burst",label:"Convention center",configFilename:"convention_burst.ron",description:"Five-floor convention center. A keynote ends and 200+ riders spill into the elevators at once — an acute stress test rather than a day cycle.",defaultStrategy:"etd",phases:Li,seedSpawns:120,featureHint:"A keynote just ended and 200+ attendees flood the elevators at once. Watch which strategies keep up and which drown.",buildingName:"Convention Center",stops:[{name:"Lobby",positionM:0},{name:"Exhibit Hall",positionM:4},{name:"Mezzanine",positionM:8},{name:"Ballroom",positionM:12},{name:"Keynote Hall",positionM:16}],defaultCars:4,elevatorDefaults:{maxSpeed:3.5,acceleration:2,deceleration:2.5,weightCapacity:1500,doorOpenTicks:300,doorTransitionTicks:60},tweakRanges:{...Io,cars:{min:1,max:6,step:1}},passengerMeanIntervalTicks:30,passengerWeightRange:[55,100],ron:`// Convention center: keynote ends, 200+ riders flood the lobby at once.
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
)`},it=19,Xt=16,Pe=4,Ro=(1+it)*Pe,Ee=1,Ie=41,Re=42,Fi=43;function j(e){return Array.from({length:Fi},(t,n)=>e(n))}const ge=e=>e===Ee||e===Ie||e===Re,$i=[{name:"Morning rush",durationSec:90,ridersPerMin:40,originWeights:j(e=>e===0?20:e===Ee?2:e===Ie?1.2:e===Re?.2:.1),destWeights:j(e=>e===0?0:e===Ee?.3:e===Ie?.4:e===Re?.7:e===21?2:e>=38&&e<=40?.6:1)},{name:"Midday meetings",durationSec:90,ridersPerMin:18,originWeights:j(e=>ge(e)?.5:1),destWeights:j(e=>ge(e)?.5:1)},{name:"Lunch crowd",durationSec:75,ridersPerMin:22,originWeights:j(e=>e===21?4:ge(e)?.25:1),destWeights:j(e=>e===21?5:ge(e)?.25:1)},{name:"Evening commute",durationSec:90,ridersPerMin:36,originWeights:j(e=>e===0||e===Ee||e===21?.3:e===Ie?.4:e===Re?1.2:1),destWeights:j(e=>e===0?20:e===Ee?1:e===Ie?.6:e===Re?.2:.1)},{name:"Late night",durationSec:60,ridersPerMin:6,originWeights:j(e=>ge(e)?1.5:.2),destWeights:j(e=>ge(e)?1.5:.2)}];function Di(){const e=[];e.push('        StopConfig(id: StopId(1),  name: "Lobby",      position: 0.0),'),e.push('        StopConfig(id: StopId(0),  name: "B1",         position: -4.0),');for(let a=1;a<=it;a++){const s=1+a,l=a*Pe;e.push(`        StopConfig(id: StopId(${s.toString().padStart(2," ")}), name: "Floor ${a}",    position: ${l.toFixed(1)}),`)}e.push(`        StopConfig(id: StopId(21), name: "Sky Lobby",  position: ${Ro.toFixed(1)}),`);for(let a=21;a<=20+Xt;a++){const s=1+a,l=a*Pe;e.push(`        StopConfig(id: StopId(${s}), name: "Floor ${a}",   position: ${l.toFixed(1)}),`)}e.push('        StopConfig(id: StopId(38), name: "Floor 37",   position: 148.0),'),e.push('        StopConfig(id: StopId(39), name: "Floor 38",   position: 152.0),'),e.push('        StopConfig(id: StopId(40), name: "Penthouse",  position: 156.0),'),e.push('        StopConfig(id: StopId(41), name: "B2",         position: -8.0),'),e.push('        StopConfig(id: StopId(42), name: "B3",         position: -12.0),');const t=[1,...Array.from({length:it},(a,s)=>2+s),21],n=[21,...Array.from({length:Xt},(a,s)=>22+s)],o=[1,21,38,39,40],i=[1,0,41,42],r=a=>a.map(s=>`StopId(${s})`).join(", "),c=(a,s,l,f)=>`                ElevatorConfig(
                    id: ${a}, name: "${s}",
                    max_speed: 4.5, acceleration: 2.0, deceleration: 2.5,
                    weight_capacity: ${f.toFixed(1)},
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
)`}const Oi=[{name:"Lobby",positionM:0},{name:"B1",positionM:-4},...Array.from({length:it},(e,t)=>({name:`Floor ${t+1}`,positionM:(t+1)*Pe})),{name:"Sky Lobby",positionM:Ro},...Array.from({length:Xt},(e,t)=>({name:`Floor ${21+t}`,positionM:(21+t)*Pe})),{name:"Floor 37",positionM:148},{name:"Floor 38",positionM:152},{name:"Penthouse",positionM:156},{name:"B2",positionM:-8},{name:"B3",positionM:-12}],Wi={id:"skyscraper-sky-lobby",label:"Skyscraper",configFilename:"skyscraper.ron",description:"40-floor tower with four elevator banks. Most cross-zone riders transfer at the sky lobby; the exec car is the only way up to the penthouse suites; a service elevator links the lobby to three basement levels (B1 loading dock, B2 parking, B3 utility plant).",defaultStrategy:"etd",phases:$i,seedSpawns:0,abandonAfterSec:240,featureHint:"Cross-zone riders transfer at the Sky Lobby (two-leg routes). The Executive car is the only way to the top 3 floors; the Service car is the only way down to B1 / B2 / B3.",buildingName:"Skyscraper",stops:Oi,defaultCars:6,elevatorDefaults:{maxSpeed:4.5,acceleration:2,deceleration:2.5,weightCapacity:1800,doorOpenTicks:240,doorTransitionTicks:60,bypassLoadUpPct:.85,bypassLoadDownPct:.55},tweakRanges:{...Io,cars:{min:6,max:6,step:1}},passengerMeanIntervalTicks:20,passengerWeightRange:[55,100],ron:Di()},yn=1e5,Sn=4e5,wn=35786e3,Hi=1e8,Ni=4;function Ue(e){return Array.from({length:Ni},(t,n)=>e(n))}const qi={id:"space-elevator",label:"Space elevator",configFilename:"space_elevator.ron",description:"A 35,786 km tether to geostationary orbit with platforms at the Karman line, LEO, and the GEO terminus. Three climbers move payload along a single cable; the counterweight beyond GEO holds the line taut.",defaultStrategy:"scan",defaultReposition:"spread",phases:[{name:"Outbound cargo",durationSec:480,ridersPerMin:6,originWeights:Ue(e=>e===0?6:1),destWeights:Ue(e=>e===0?0:e===1?2:e===2?3:4)},{name:"Inbound cargo",durationSec:360,ridersPerMin:5,originWeights:Ue(e=>e===0?0:e===1?1:e===2?3:5),destWeights:Ue(e=>e===0?6:1)}],seedSpawns:24,abandonAfterSec:1800,featureHint:"Three climbers share a single 35,786 km tether. Watch the trapezoidal motion play out at scale: long cruise at 3,600 km/h between Karman, LEO, and the geostationary platform.",buildingName:"Orbital Tether",stops:[{name:"Ground Station",positionM:0},{name:"Karman Line",positionM:yn},{name:"LEO Transfer",positionM:Sn},{name:"GEO Platform",positionM:wn}],defaultCars:3,elevatorDefaults:{maxSpeed:1e3,acceleration:10,deceleration:10,weightCapacity:1e4,doorOpenTicks:300,doorTransitionTicks:60},tweakRanges:{cars:{min:1,max:3,step:1},maxSpeed:{min:250,max:2e3,step:250},weightCapacity:{min:2e3,max:2e4,step:2e3},doorCycleSec:{min:4,max:12,step:1}},passengerMeanIntervalTicks:1200,passengerWeightRange:[60,90],tether:{counterweightAltitudeM:Hi,showDayNight:!1},ron:`// Tether to GEO (35,786 km). Three climbers at 1,000 m/s; same engine, scaled up.
SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Orbital Tether",
        stops: [
            StopConfig(id: StopId(0), name: "Ground Station", position: 0.0),
            StopConfig(id: StopId(1), name: "Karman Line",    position: ${yn.toFixed(1)}),
            StopConfig(id: StopId(2), name: "LEO Transfer",   position: ${Sn.toFixed(1)}),
            StopConfig(id: StopId(3), name: "GEO Platform",   position: ${wn.toFixed(1)}),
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
)`},Le=[Wi,qi,ji,Bi];function q(e){const t=Le.find(o=>o.id===e);if(t)return t;const n=Le[0];if(n)return n;throw new Error(`unknown scenario "${e}" and empty registry`)}const Mo={cars:"ec",maxSpeed:"ms",weightCapacity:"wc",doorCycleSec:"dc"},W={mode:"compare",questStage:"first-floor",scenario:"skyscraper-sky-lobby",strategyA:"scan",strategyB:"rsr",repositionA:"lobby",repositionB:"adaptive",compare:!0,seed:"otis",intensity:1,speed:2,overrides:{}},Vi=["scan","look","nearest","etd","destination","rsr"],Yi=["adaptive","predictive","lobby","spread","none"];function kn(e,t){return e!==null&&Vi.includes(e)?e:t}function _n(e,t){return e!==null&&Yi.includes(e)?e:t}const zt=new Set;function Cn(e){return zt.add(e),()=>zt.delete(e)}function G(e){const t=xo(e);if(window.location.search!==t){window.history.replaceState(null,"",t);for(const n of zt)n(e)}}function Ki(e,t){return e==="compare"||e==="quest"?e:t}function xo(e){const t=new URLSearchParams;e.mode!==W.mode&&t.set("m",e.mode),e.mode==="quest"&&e.questStage!==W.questStage&&t.set("qs",e.questStage),t.set("s",e.scenario),t.set("a",e.strategyA),t.set("b",e.strategyB);const n=q(e.scenario).defaultReposition,o=n??W.repositionA,i=n??W.repositionB;e.repositionA!==o&&t.set("pa",e.repositionA),e.repositionB!==i&&t.set("pb",e.repositionB),t.set("c",e.compare?"1":"0"),t.set("k",e.seed),t.set("i",String(e.intensity)),t.set("x",String(e.speed));for(const r of Se){const c=e.overrides[r];c!==void 0&&Number.isFinite(c)&&t.set(Mo[r],Ji(c))}return`?${t.toString()}`}function Qi(e){const t=new URLSearchParams(e),n={};for(const o of Se){const i=t.get(Mo[o]);if(i===null)continue;const r=Number(i);Number.isFinite(r)&&(n[o]=r)}return{mode:Ki(t.get("m"),W.mode),questStage:(t.get("qs")??"").trim()||W.questStage,scenario:t.get("s")??W.scenario,strategyA:kn(t.get("a")??t.get("d"),W.strategyA),strategyB:kn(t.get("b"),W.strategyB),repositionA:_n(t.get("pa"),W.repositionA),repositionB:_n(t.get("pb"),W.repositionB),compare:t.has("c")?t.get("c")==="1":W.compare,seed:(t.get("k")??"").trim()||W.seed,intensity:Tn(t.get("i"),W.intensity),speed:Tn(t.get("x"),W.speed),overrides:n}}function Tn(e,t){if(e===null)return t;const n=Number(e);return Number.isFinite(n)?n:t}function Ji(e){return Number.isInteger(e)?String(e):Number(e.toFixed(2)).toString()}function Ao(e){let t=2166136261;const n=e.trim();for(let o=0;o<n.length;o++)t^=n.charCodeAt(o),t=Math.imul(t,16777619);return t>>>0}const Zi=["scan","look","nearest","etd","destination","rsr"],ye={scan:"SCAN",look:"LOOK",nearest:"NEAREST",etd:"ETD",destination:"DCS",rsr:"RSR"},Po={scan:"Sweep end-to-end, reverse at each end.",look:"Sweep until last call, then reverse.",nearest:"Assign each call to the closest car.",etd:"Assign by estimated time-to-destination.",destination:"Riders enter destination at the lobby; the group optimises.",rsr:"ETD penalised by queue length."},er=["adaptive","predictive","lobby","spread","none"],Be={adaptive:"Adaptive",predictive:"Predictive",lobby:"Lobby",spread:"Spread",none:"Stay"},Lo={adaptive:"Switch by traffic mode; the default.",predictive:"Park near the most-active floor.",lobby:"Return idle cars to the lobby.",spread:"Fan idle cars across the shaft.",none:"Idle cars stay where they finished."},tr="scenario-card inline-flex items-center gap-1.5 px-2 py-1 border-b-2 border-b-transparent text-content-tertiary text-[12px] font-medium cursor-pointer transition-colors duration-fast select-none whitespace-nowrap hover:text-content aria-pressed:text-content aria-pressed:border-b-accent max-md:flex-none max-md:snap-start",nr="inline-flex items-center justify-center min-w-[15px] h-[15px] px-1 text-[9.5px] font-semibold text-content-disabled bg-surface border border-stroke rounded-sm tabular-nums max-md:hidden";function or(e){const t=document.createDocumentFragment();Le.forEach((i,r)=>{const c=ie("button",tr);c.type="button",c.dataset.scenarioId=i.id,c.setAttribute("aria-pressed","false"),c.title=i.description,c.append(ie("span","",i.label),ie("span",nr,String(r+1))),t.appendChild(c)}),e.scenarioCards.replaceChildren(t);const n=2,o=()=>{const i=e.scenarioCards.scrollLeft+e.scenarioCards.clientWidth>=e.scenarioCards.scrollWidth-n;e.scenarioCards.classList.toggle("is-at-end",i)};e.scenarioCards.addEventListener("scroll",o,{passive:!0}),o()}function Bo(e,t){for(const n of e.scenarioCards.children){const o=n;o.setAttribute("aria-pressed",o.dataset.scenarioId===t?"true":"false")}}async function Fo(e,t,n,o,i){const r=q(n);r.airport!==void 0&&(e.permalink={...e.permalink,compare:!1});const a=e.permalink.compare?e.permalink.strategyA:r.defaultStrategy,s=r.defaultReposition!==void 0&&!e.permalink.compare?r.defaultReposition:e.permalink.repositionA;e.permalink={...e.permalink,scenario:r.id,strategyA:a,repositionA:s,overrides:{}},G(e.permalink),i.renderPaneStrategyInfo(t.paneA,a),i.renderPaneRepositionInfo(t.paneA,s),i.refreshStrategyPopovers(),Bo(t,r.id),await o(),i.renderTweakPanel(),i.applyGating(r),N(t.toast,`${r.label} · ${ye[a]}`)}function ir(e){const t=q(e.scenario);e.scenario=t.id}const rr=["layout","scenario-picker","scenario-config","controls-bar","cabin-legend"],sr=["quest-pane"];function ar(e){const t=e==="quest";for(const n of rr){const o=document.getElementById(n);o&&o.classList.toggle("hidden",t)}for(const n of sr){const o=document.getElementById(n);o&&(o.classList.toggle("hidden",!t),o.classList.toggle("flex",t))}}function cr(e){const t=document.getElementById("mode-toggle");if(!t)return;const n=t.querySelectorAll("button[data-mode]");for(const o of n){const i=o.dataset.mode===e;o.dataset.active=String(i),o.setAttribute("aria-pressed",String(i))}t.addEventListener("click",o=>{const i=o.target;if(!(i instanceof HTMLElement))return;const r=i.closest("button[data-mode]");if(!r)return;const c=r.dataset.mode;if(c!=="compare"&&c!=="quest"||c===e)return;const a=new URL(window.location.href);c==="compare"?(a.searchParams.delete("m"),a.searchParams.delete("qs")):a.searchParams.set("m",c),window.location.assign(a.toString())})}const En=/(\/\/[^\n]*)|("(?:[^"\\]|\\.)*")|(-?\d+(?:\.\d+)?)|([A-Z][A-Za-z0-9_]*)|([a-z_][A-Za-z0-9_]*)(?=\s*:)|([A-Za-z_][A-Za-z0-9_]*)/g;function lr(e){const t=[];let n=0;En.lastIndex=0;let o;for(;(o=En.exec(e))!==null;)o.index>n&&t.push({cls:"",text:e.slice(n,o.index)}),o[1]!==void 0?t.push({cls:"ron-c",text:o[1]}):o[2]!==void 0?t.push({cls:"ron-s",text:o[2]}):o[3]!==void 0?t.push({cls:"ron-n",text:o[3]}):o[4]!==void 0?t.push({cls:"ron-t",text:o[4]}):o[5]!==void 0?t.push({cls:"ron-k",text:o[5]}):o[6]!==void 0&&t.push({cls:"",text:o[6]}),n=o.index+o[0].length;return n<e.length&&t.push({cls:"",text:e.slice(n)}),t}function dr(e,t){const n=document.createElement("div");n.className="ron-row";const o=document.createElement("span");o.className="ron-ln",o.textContent=String(t),n.appendChild(o);const i=document.createElement("span");i.className="ron-code";const r=lr(e);if(r.length===0)i.textContent=" ";else for(const c of r)if(c.cls){const a=document.createElement("span");a.className=c.cls,a.textContent=c.text,i.appendChild(a)}else i.appendChild(document.createTextNode(c.text));return n.appendChild(i),n}function pr(e){const t=document.createDocumentFragment(),n=e.split(`
`);for(let o=0;o<n.length;o++)t.appendChild(dr(n[o]??"",o+1));return t}function Xe(e){const t=document.getElementById(e);if(!t)throw new Error(`missing element #${e} (scenario-config)`);return t}const ur="(min-width: 768px)";function fr(e){const t=Xe("scenario-config-details"),n=Xe("scenario-config-filename"),o=Xe("scenario-config-code"),i=Xe("scenario-config-copy");t.open=window.matchMedia(ur).matches;let r="",c="";return i.addEventListener("click",a=>{if(a.preventDefault(),a.stopPropagation(),!c)return;const s=navigator.clipboard;if(!s){N(e,"Copy failed");return}s.writeText(c).then(()=>{N(e,"Config copied")}).catch(()=>{N(e,"Copy failed")})}),a=>{if(a===r)return;const s=q(a);r=a,c=s.ron,n.textContent=s.configFilename,o.replaceChildren(pr(s.ron))}}let Tt=null;async function $o(){if(!Tt){const e=new URL("pkg/elevator_wasm.js",document.baseURI).href,t=new URL("pkg/elevator_wasm_bg.wasm",document.baseURI).href;Tt=import(e).then(async n=>(await n.default(t),n))}return Tt}class sn{#e;#n;constructor(t){this.#e=t,this.#n=t.dt()}static async create(t,n,o){const i=await $o();return new sn(new i.WasmSim(t,n,o))}step(t){this.#e.stepMany(t)}drainEvents(){return this.#e.drainEvents()}get dt(){return this.#n}tick(){return Number(this.#e.currentTick())}strategyName(){return this.#e.strategyName()}trafficMode(){return this.#e.trafficMode()}setStrategy(t){return this.#e.setStrategy(t)}spawnRider(t,n,o,i){return this.#e.spawnRider(t,n,o,i)}setTrafficRate(t){this.#e.setTrafficRate(t)}trafficRate(){return this.#e.trafficRate()}snapshot(){return this.#e.snapshot()}metrics(){return this.#e.metrics()}waitingCountAt(t){return this.#e.waitingCountAt(t)}applyPhysicsLive(t){try{return this.#e.setMaxSpeedAll(t.maxSpeed),this.#e.setWeightCapacityAll(t.weightCapacityKg),this.#e.setDoorOpenTicksAll(t.doorOpenTicks),this.#e.setDoorTransitionTicksAll(t.doorTransitionTicks),!0}catch{return!1}}dispose(){this.#e.free()}}class Do{#e;#n=0;#t=[];#i=0;#l=0;#a=0;#c=1;#d=0;constructor(t){this.#e=hr(BigInt(t>>>0))}setPhases(t){this.#t=t,this.#i=t.reduce((o,i)=>o+i.durationSec,0);let n=0;for(const o of t)o.ridersPerMin>n&&(n=o.ridersPerMin);this.#l=n,this.#a=0,this.#n=0}setIntensity(t){this.#c=Math.max(0,t)}setPatienceTicks(t){this.#d=Math.max(0,Math.floor(t))}drainSpawns(t,n){if(this.#t.length===0)return[];const o=t.stops.filter(a=>a.stop_id!==4294967295);if(o.length<2)return[];const i=Math.min(Math.max(0,n),1),r=this.#t[this.currentPhaseIndex()];if(!r)return[];this.#n+=r.ridersPerMin*this.#c/60*i,this.#a=(this.#a+i)%(this.#i||1);const c=[];for(;this.#n>=1;)this.#n-=1,c.push(this.#r(o,r));return c}currentPhaseIndex(){if(this.#t.length===0)return 0;let t=this.#a;for(const[n,o]of this.#t.entries())if(t-=o.durationSec,t<0)return n;return this.#t.length-1}currentPhaseLabel(){return this.#t[this.currentPhaseIndex()]?.name??""}currentPhaseRatio(){if(this.#t.length===0)return 0;const t=this.#t[this.currentPhaseIndex()];return t&&this.#l>0?t.ridersPerMin/this.#l:0}phaseProgress(){return this.#i<=0?0:Math.min(1,this.#a/this.#i)}progressInPhase(){if(this.#t.length===0)return 0;let t=this.#a;for(const n of this.#t){const o=n.durationSec;if(t<o)return o>0?Math.min(1,t/o):0;t-=o}return 1}phases(){return this.#t}#r(t,n){const o=this.#s(t.length,n.originWeights);let i=this.#s(t.length,n.destWeights);i===o&&(i=(i+1)%t.length);const r=t[o],c=t[i];if(!r||!c)throw new Error("stop index out of bounds");const a=50+this.#u()*50;return{originStopId:r.stop_id,destStopId:c.stop_id,weight:a,...this.#d>0?{patienceTicks:this.#d}:{}}}#s(t,n){if(!n||n.length!==t)return this.#p(t);let o=0;for(const r of n)o+=Math.max(0,r);if(o<=0)return this.#p(t);let i=this.#u()*o;for(const[r,c]of n.entries())if(i-=Math.max(0,c),i<0)return r;return t-1}#o(){let t=this.#e=this.#e+0x9e3779b97f4a7c15n&0xffffffffffffffffn;return t=(t^t>>30n)*0xbf58476d1ce4e5b9n&0xffffffffffffffffn,t=(t^t>>27n)*0x94d049bb133111ebn&0xffffffffffffffffn,t^t>>31n}#p(t){return Number(this.#o()%BigInt(t))}#u(){return Number(this.#o()>>11n)/2**53}}function hr(e){let t=e+0x9e3779b97f4a7c15n&0xffffffffffffffffn;return t=(t^t>>30n)*0xbf58476d1ce4e5b9n&0xffffffffffffffffn,t=(t^t>>27n)*0x94d049bb133111ebn&0xffffffffffffffffn,t^t>>31n}function lt(e){return{nx:Math.sin(e.tangent),ny:-Math.cos(e.tangent)}}function Oo(e,t){const{nx:n,ny:o}=lt(e);return{x:e.x-n*t,y:e.y-o*t,tangent:e.tangent}}function Fe(e,t){const{cx:n,cy:o,w:i,h:r,r:c}=t,a=n-i/2,s=o-r/2,l=n+i/2,f=o+r/2;e.beginPath(),e.moveTo(a+c,s),e.lineTo(l-c,s),e.arcTo(l,s,l,s+c,c),e.lineTo(l,f-c),e.arcTo(l,f,l-c,f,c),e.lineTo(a+c,f),e.arcTo(a,f,a,f-c,c),e.lineTo(a,s+c),e.arcTo(a,s,a+c,s,c),e.closePath()}function Wo(e,t,n,o,i,r,c,a){return!(e+n<=i||i+c<=e||t+o<=r||r+a<=t)}const gr=12;function mr(e,t,n,o,i){if(!i(e))return{x:e.x,y:e.y};for(let r=0;r<gr;r++){const a=(r%2===0?1:-1)*n*(Math.floor(r/2)+1),s=e.x+Math.cos(t)*a,l=e.y+Math.sin(t)*a,f={...e,x:Math.max(4,Math.min(o.w-e.w-4,s)),y:Math.max(4,Math.min(o.h-e.h-4,l))};if(!i(f))return{x:f.x,y:f.y}}return{x:e.x,y:e.y}}const dt={idle:"#6b6b75",moving:"#f59e0b",repositioning:"#a78bfa","door-opening":"#fbbf24",loading:"#7dd3fc","door-closing":"#fbbf24",stopped:"#8b8c92",unknown:"#6b6b75"},br="#2a2a35",vr="#a1a1aa",U='"Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',yr=["rgba(8, 10, 14, 0.55)","rgba(8, 10, 14, 0.55)","rgba(58, 34, 4, 0.55)","rgba(6, 30, 42, 0.55)"],Sr=["#3a3a45","#3a3a45","#8a5a1a","#2d5f70"],wr="rgba(8, 10, 14, 0.55)",kr="#3a3a45",_r=[1,1,.5,.42],Cr=["LOW","HIGH","VIP","SERVICE"],Tr="#e6c56b",Er="#9bd4c4",Ir=["#a1a1aa","#a1a1aa","#d8a24a","#7cbdd8"],Rr="#a1a1aa",Mr="#4a4a55",xr="#f59e0b",Ho="#7dd3fc",No="#fda4af",Et="#fafafa",qo="#8b8c92",Go="rgba(250, 250, 250, 0.95)",Ar=700,jt=3,Pr=.05;function In(e){return e<12e3?"troposphere":e<5e4?"stratosphere":e<8e4?"mesosphere":e<7e5?"thermosphere":e>=354e5&&e<=362e5?"geostationary":"exosphere"}function Lr(e){const t=[];for(let n=3;n<=8;n++){const o=10**n;if(o>e)break;t.push({altitudeM:o,label:pt(o)})}return t}function pt(e){if(e<1e3)return`${Math.round(e)} m`;const t=e/1e3;return t<10?`${t.toFixed(1)} km`:t<1e3?`${t.toFixed(0)} km`:`${t.toLocaleString("en-US",{maximumFractionDigits:0})} km`}function Uo(e){const t=Math.abs(e);return t<1?`${t.toFixed(2)} m/s`:t<100?`${t.toFixed(0)} m/s`:`${(t*3.6).toFixed(0)} km/h`}function Rn(e,t,n){const o=Math.abs(e);if(o<.5)return"idle";const i=o-Math.abs(t);return o>=n*.95&&Math.abs(i)<n*.005?"cruise":i>0?"accel":i<0?"decel":"cruise"}function Xo(e){if(!Number.isFinite(e)||e<=0)return"—";if(e<60)return`${Math.round(e)} s`;if(e<3600){const o=Math.floor(e/60),i=Math.round(e%60);return i===0?`${o}m`:`${o}m ${i}s`}const t=Math.floor(e/3600),n=Math.round(e%3600/60);return n===0?`${t}h`:`${t}h ${n}m`}function zo(e,t,n,o,i,r){const c=Math.abs(t-e);if(c<.001)return 0;const a=Math.abs(n);if(a*a/(2*r)>=c)return a>0?a/r:0;const l=Math.max(0,(o-a)/i),f=a*l+.5*i*l*l,p=o/r,d=o*o/(2*r);if(f+d>=c){const g=(2*i*r*c+r*a*a)/(i+r),m=Math.sqrt(Math.max(g,a*a));return(m-a)/i+m/r}const u=c-f-d;return l+u/Math.max(o,.001)+p}class Br{hoveredCarId;trainAnchors=new Map;setHovered(t){this.hoveredCarId=t}pick(t,n,o){let i,r=o*o;for(const[c,a]of this.trainAnchors){const s=a.x-t,l=a.y-n,f=s*s+l*l;f<r&&(r=f,i=c)}return i}}const Fr="rgba(20, 22, 30, 0.78)",$r="rgba(255, 255, 255, 0.08)",Dr="#fafafa",Or="#a1a1aa",Wr=new Set(["loading","door-opening","door-closing"]);function jo(e){return Wr.has(e.phase)}function Hr(e){const t=Math.abs(e)*3.6;return t<.5?"0 km/h":`${Math.round(t)} km/h`}function Mn(e,t,n){for(let o=0;o<t.length;o++){if(o===n)continue;const i=t[o];if(i&&Wo(e.x,e.y,e.w,e.h,i.bx,i.by,i.bubbleW,i.bubbleH))return!0}return!1}function Nr(e,t){for(const n of t)if(Wo(e.x,e.y,e.w,e.h,n.x,n.y,n.w,n.h))return!0;return!1}function qr(e,t){const n=jo(e.car)?"@":"→",o=e.nextStop?.name??"—",i=Hr(e.car.v);let r="—";if(e.nextStop&&Number.isFinite(e.remainingM)){const c=zo(0,e.remainingM,Math.abs(e.car.v),t.maxSpeed,t.acceleration,t.deceleration);r=Xo(c)}return{head:`${n} ${o}`,tail:`${i}  ${r}`}}function Gr(e,t,n,o,i,r,c,a,s,l){l.trainAnchors.clear();for(const h of t)l.trainAnchors.set(h.car.id,{x:h.anchor.x,y:h.anchor.y});if(t.length===0||Math.min(n,o)<340)return;const f=t.filter(h=>jo(h.car)||h.car.id===l.hoveredCarId);if(f.length===0)return;const p=c?11:10,d=8,u=4,g=[];e.font=`600 ${p}px ${U}`;const m=e.measureText("  ").width;for(const h of f){const{head:b,tail:w}=qr(h,r),v=e.measureText(b).width+(w?m+e.measureText(w).width:0)+d*2,S=p+u*2,{nx:_,ny:C}=lt(h.anchor),T=h.isInner?-1:1,R=a+14,y=h.anchor.x+_*T*R,I=h.anchor.y+C*T*R,M=Math.max(4,Math.min(n-v-4,y-v/2)),x=Math.max(4,Math.min(o-S-4,I-S/2));g.push({placement:h,head:b,tail:w,bx:M,by:x,bubbleW:v,bubbleH:S})}for(let h=0;h<g.length;h++){const b=g[h];if(!b)continue;const w={w:b.bubbleW,h:b.bubbleH},k=mr({x:b.bx,y:b.by,...w},b.placement.anchor.tangent,b.bubbleH*.5+8,{w:n,h:o},v=>Mn(v,g,h)||Nr(v,s));if(b.bx=k.x,b.by=k.y,Mn({...k,...w},g,h)&&i.w>b.bubbleW+8&&i.h>b.bubbleH+8){const v=g.slice(0,h).filter(T=>T.bx>=i.x&&T.bx+T.bubbleW<=i.x+i.w&&T.by>=i.y&&T.by+T.bubbleH<=i.y+i.h),S=b.bubbleH+4,_=Math.max(1,Math.floor((i.h-b.bubbleH)/S)+1),C=Math.min(v.length,_-1);b.bx=i.x+(i.w-b.bubbleW)/2,b.by=i.y+C*S}}e.textBaseline="middle",e.textAlign="left",e.font=`600 ${p}px ${U}`;for(const h of g){const b={cx:h.bx+h.bubbleW/2,cy:h.by+h.bubbleH/2,w:h.bubbleW,h:h.bubbleH,r:4};e.fillStyle=Fr,Fe(e,b),e.fill(),e.strokeStyle=$r,e.lineWidth=1,Fe(e,b),e.stroke();const w=h.by+h.bubbleH/2;if(e.fillStyle=Dr,e.fillText(h.head,h.bx+d,w),h.tail){const k=h.bx+d+e.measureText(h.head).width+m;e.fillStyle=Or,e.fillText(h.tail,k,w)}}}const Ur="rgba(125, 211, 252, 0.45)",Xr="rgba(253, 164, 175, 0.4)",zr="#7dd3fc",jr="#fda4af",Vr="rgba(125, 211, 252, 0.9)",Yr="rgba(253, 164, 175, 0.9)",Kr="#a1a1aa",xn="rgba(212, 212, 216, 0.55)",Qr=480,K=4,ze=4,Vt=4;function Jr(e,t,n,o,i,r,c,a,s){e.save();const l=Math.min(n,o),f=l>=Qr,p=f?95:32,d=44,u=Math.min(n*.92,Math.max(160,n-p*2)),g=Math.min(Math.max(120,o-d*2),n*.5),m=Math.min(u,g)*.32,h=Math.max(14,l*.025),b=Math.max(1.5,l*.005),w={cx:n/2,cy:o/2,w:u,h:g,r:m,color:Ur,thickness:b},k={cx:n/2,cy:o/2,w:u-h*2,h:g-h*2,r:Math.max(0,m-h),color:Xr,thickness:b};An(e,w),An(e,k);const v=t.stops.slice(0,i.outerStopCount),S=t.stops.slice(i.outerStopCount),_=[...new Set(t.cars.map(O=>O.line))].sort((O,te)=>O-te),C=_[0],T=_[1],R=[],y=[];for(const O of t.cars)O.line===C?R.push(O):O.line===T&&y.push(O);const I=Zr(e,v,S,w,h,i,f),M=ts(w),x=M/K*.7,F=M/K,A=Math.max(9,b*2.8),B=Ln(e,R,v,w,0,i,x,A,F,!1,zr),X=Ln(e,y,S,w,h,i,x,A,F,!0,jr),J={x:k.cx-k.w/2+k.r+6,y:k.cy-k.h/2+k.r+6,w:Math.max(0,k.w-2*(k.r+6)),h:Math.max(0,k.h-2*(k.r+6))};Gr(e,[...B,...X],n,o,J,a,f,A,I,s),e.restore()}function an(e){return 2*Math.max(0,e.w-2*e.r)+2*Math.max(0,e.h-2*e.r)+2*Math.PI*e.r}function Vo(e,t){const n=(t%1+1)%1,o=an(e);let i=n*o;const r=e.w,c=e.h,a=e.r,s=Math.max(0,r-2*a),l=Math.max(0,c-2*a),f=Math.PI*a/2,p=e.cx-r/2,d=e.cx+r/2,u=e.cy-c/2,g=e.cy+c/2;if(i<s)return{x:p+a+i,y:u,tangent:0};if(i-=s,i<f){const h=-Math.PI/2+i/f*(Math.PI/2);return{x:d-a+Math.cos(h)*a,y:u+a+Math.sin(h)*a,tangent:h+Math.PI/2}}if(i-=f,i<l)return{x:d,y:u+a+i,tangent:Math.PI/2};if(i-=l,i<f){const h=0+i/f*(Math.PI/2);return{x:d-a+Math.cos(h)*a,y:g-a+Math.sin(h)*a,tangent:h+Math.PI/2}}if(i-=f,i<s)return{x:d-a-i,y:g,tangent:Math.PI};if(i-=s,i<f){const h=Math.PI/2+i/f*(Math.PI/2);return{x:p+a+Math.cos(h)*a,y:g-a+Math.sin(h)*a,tangent:h+Math.PI/2}}if(i-=f,i<l)return{x:p,y:g-a-i,tangent:-Math.PI/2};if(i-=l,f<=0)return{x:p+a,y:u,tangent:0};const m=Math.PI+i/f*(Math.PI/2);return{x:p+a+Math.cos(m)*a,y:u+a+Math.sin(m)*a,tangent:m+Math.PI/2}}function An(e,t){Fe(e,t),e.strokeStyle=t.color,e.lineWidth=t.thickness,e.lineCap="butt",e.lineJoin="round",e.stroke()}function Zr(e,t,n,o,i,r,c){const a=Math.max(5,i*.12),s=11,l=[];e.strokeStyle=xn,e.lineWidth=Math.max(1.4,o.thickness*1.1),e.lineCap="round";const f=Math.min(t.length,n.length);for(let p=0;p<f;p++){const d=t[p],u=n[p];if(!d||!u)continue;const g=d.y/r.circumferenceM,m=Vo(o,g),h=Oo(m,i);e.beginPath(),e.moveTo(m.x,m.y),e.lineTo(h.x,h.y),e.stroke();const b=Math.max(1.8,a*.22),w=b*2.4,k=a+b*1.6+w*(Vt-1)+b,{nx:v,ny:S}=lt(m),_=k+s*.8+4,C=m.x+v*_,T=m.y+S*_;e.font=`500 ${s}px ${U}`,e.fillStyle=Kr,e.textAlign="center",e.textBaseline="middle";const R=c?d.name:es(d.name),y=e.measureText(R).width;e.fillText(R,C,T);const I=3;l.push({x:C-y/2-I,y:T-s/2-I,w:y+I*2,h:s+I*2}),Pn(e,m,d.waiting,"outward",Vr,a),Pn(e,h,u.waiting,"inward",Yr,a),e.strokeStyle=xn,e.lineWidth=Math.max(1.4,o.thickness*1.1),e.lineCap="round"}return l}function es(e){return e==="Plane Train"?"P":e==="Terminal"?"T":e.startsWith("Concourse ")?e.slice(10,11).toUpperCase():e.slice(0,1).toUpperCase()}function Pn(e,t,n,o,i,r){if(n<=0)return;const{nx:c,ny:a}=lt(t),s=o==="outward"?1:-1,l=c*s,f=a*s,p=Math.cos(t.tangent),d=Math.sin(t.tangent),u=Math.max(1.8,r*.22),g=u*2.4,m=r+u*1.6,h=ze*Vt,b=Math.max(0,n-h),w=Math.min(n,h);e.fillStyle=i;for(let k=0;k<w;k++){const v=Math.floor(k/ze),_=k%ze-(ze-1)/2,C=m+g*v,T=t.x+l*C+p*(_*g),R=t.y+f*C+d*(_*g);e.beginPath(),e.arc(T,R,u,0,Math.PI*2),e.fill()}if(b>0){const k=m+g*(Vt-1),v=t.x+l*(k+g*1.4),S=t.y+f*(k+g*1.4);e.font=`600 ${Math.round(u*4)}px sans-serif`,e.textAlign="center",e.textBaseline="middle",e.fillText(`+${b}`,v,S)}}function ts(e){const t=an(e);return Math.min(110,t*.075)}function ns(e){const t=new Array(K).fill(0),n=Math.floor(e/K),o=e-n*K;for(let i=0;i<K;i++)t[i]=n+(i<o?1:0);return t}function Ln(e,t,n,o,i,r,c,a,s,l,f){if(t.length===0)return[];const p=an(o),d=m=>{const h=Vo(o,m);return i>0?Oo(h,i):h},u=[],g=K*s/2;for(const m of t){const h=m.y/r.circumferenceM,b=ns(m.riders),w=l?-1:1,v=(l?1-h:h)+w*g/p,S=[];for(let y=0;y<K;y++){const I=-w*(y*s+s/2),M=((v+I/p)%1+1)%1;S.push(d(M))}for(let y=0;y<K;y++){const I=S[y];if(!I)continue;const M=b[y]??0;is(e,I,c,a,f,M,y===0,w)}const _=((v+-w*s/2/p)%1+1)%1,C=d(_),T=os(m,n,r.circumferenceM),R=T?(T.y-m.y+r.circumferenceM)%r.circumferenceM:1/0;u.push({car:m,anchor:C,nextStop:T,remainingM:R,isInner:l})}return u}function os(e,t,n){let o,i=1/0;for(const r of t){const c=(r.y-e.y+n)%n;c<=.001||c<i&&(i=c,o=r)}return o}function is(e,t,n,o,i,r,c,a){e.save(),e.translate(t.x,t.y),e.rotate(t.tangent);const s=n/2,l=o/2,f=Math.min(n,o)*.25,p={cx:0,cy:0,w:n,h:o,r:f};if(Fe(e,p),e.fillStyle=i,e.fill(),c){Fe(e,p),e.fillStyle="rgba(255, 255, 255, 0.55)",e.fill();const d=a*(s-f*.4),u=a*(s-f*.4-l*.95);e.strokeStyle="rgba(255, 255, 255, 0.95)",e.lineWidth=Math.max(1.2,l*.32),e.lineCap="round",e.lineJoin="round",e.beginPath(),e.moveTo(u,-l*.55),e.lineTo(d,0),e.lineTo(u,l*.55),e.stroke()}r>0&&rs(e,n,o,r),e.restore()}function rs(e,t,n,o){const i=Math.max(1.5,t*.1),r=Math.max(1,n*.18),c=Math.max(1,t-i*2),a=Math.max(1,n-r*2),s=o>8?3:2,l=Math.max(1,Math.ceil(o/s)),f=c/l,p=a/s,d=Math.max(.7,Math.min(f,p)*.36);e.fillStyle="rgba(20, 22, 30, 0.85)";let u=0;for(let g=0;g<s&&u<o;g++)for(let m=0;m<l&&u<o;m++){const h=-t/2+i+f*(m+.5),b=-n/2+r+p*(g+.5);e.beginPath(),e.arc(h,b,d,0,Math.PI*2),e.fill(),u++}}const Bn=["standard","briefcase","bag","short","tall"];function Q(e,t){let n=(e^2654435769)>>>0;return n=Math.imul(n^t,2246822507)>>>0,n=(n^n>>>13)>>>0,n=Math.imul(n,3266489909)>>>0,Bn[n%Bn.length]??"standard"}function ss(e,t){switch(e){case"short":{const n=t*.82;return{headR:n,shoulderW:n*2.3,waistW:n*1.6,footW:n*1.9,bodyH:n*5.2,neckGap:n*.2}}case"tall":return{headR:t*1.05,shoulderW:t*2.2,waistW:t*1.5,footW:t*1.9,bodyH:t*7.5,neckGap:t*.2};case"standard":case"briefcase":case"bag":default:return{headR:t,shoulderW:t*2.5,waistW:t*1.7,footW:t*2,bodyH:t*6,neckGap:t*.2}}}function cn(e,t,n,o,i,r="standard"){const c=ss(r,o),s=n-.5,l=s-c.bodyH,f=l-c.neckGap-c.headR,p=c.bodyH*.08,d=s-c.headR*.8;if(e.fillStyle=i,e.beginPath(),e.moveTo(t-c.shoulderW/2,l+p),e.lineTo(t-c.shoulderW/2+p,l),e.lineTo(t+c.shoulderW/2-p,l),e.lineTo(t+c.shoulderW/2,l+p),e.lineTo(t+c.waistW/2,d),e.lineTo(t+c.footW/2,s),e.lineTo(t-c.footW/2,s),e.lineTo(t-c.waistW/2,d),e.closePath(),e.fill(),e.beginPath(),e.arc(t,f,c.headR,0,Math.PI*2),e.fill(),r==="briefcase"){const u=Math.max(1.6,c.headR*.9),g=t+c.waistW/2+u*.1,m=s-u-.5;e.fillRect(g,m,u,u);const h=u*.55;e.fillRect(g+(u-h)/2,m-1,h,1)}else if(r==="bag"){const u=Math.max(1.3,c.headR*.9),g=t-c.shoulderW/2-u*.35,m=l+c.bodyH*.35;e.beginPath(),e.arc(g,m,u,0,Math.PI*2),e.fill(),e.strokeStyle=i,e.lineWidth=.8,e.beginPath(),e.moveTo(g+u*.2,m-u*.8),e.lineTo(t+c.shoulderW/2-p,l+.5),e.stroke()}else if(r==="tall"){const u=c.headR*2.1,g=Math.max(1,c.headR*.45);e.fillRect(t-u/2,f-c.headR-g+.4,u,g)}}function as(e,t,n,o,i,r,c,a,s){const f=Math.max(1,Math.floor((i-14)/a.figureStride)),p=Math.min(r,f),d=-2;for(let u=0;u<p;u++){const g=t+d+o*u*a.figureStride,m=u+0,h=Q(s,m);cn(e,g,n,a.figureHeadR,c,h)}if(r>p){e.fillStyle=qo,e.font=`${a.fontSmall.toFixed(0)}px ui-sans-serif, system-ui, sans-serif`,e.textAlign="right",e.textBaseline="alphabetic";const u=t+d+o*p*a.figureStride;e.fillText(`+${r-p}`,u,n-1)}}function se(e,t,n,o,i,r){const c=Math.min(r,o/2,i/2);if(e.beginPath(),typeof e.roundRect=="function"){e.roundRect(t,n,o,i,c);return}e.moveTo(t+c,n),e.lineTo(t+o-c,n),e.quadraticCurveTo(t+o,n,t+o,n+c),e.lineTo(t+o,n+i-c),e.quadraticCurveTo(t+o,n+i,t+o-c,n+i),e.lineTo(t+c,n+i),e.quadraticCurveTo(t,n+i,t,n+i-c),e.lineTo(t,n+c),e.quadraticCurveTo(t,n,t+c,n),e.closePath()}function Yo(e,t,n){if(e.measureText(t).width<=n)return t;const o="…";let i=0,r=t.length;for(;i<r;){const c=i+r+1>>1;e.measureText(t.slice(0,c)+o).width<=n?i=c:r=c-1}return i===0?o:t.slice(0,i)+o}function cs(e,t){for(const n of t){const o=n.width/2;e.fillStyle=n.fill,e.fillRect(n.cx-o,n.top,n.width,n.bottom-n.top)}e.lineWidth=1;for(const n of t){const o=n.width/2;e.strokeStyle=n.frame;const i=n.cx-o+.5,r=n.cx+o-.5;e.beginPath(),e.moveTo(i,n.top),e.lineTo(i,n.bottom),e.moveTo(r,n.top),e.lineTo(r,n.bottom),e.stroke()}}function ls(e,t,n){if(t.length===0)return;e.font=`600 ${n.fontSmall.toFixed(0)}px ${U}`,e.textBaseline="alphabetic",e.textAlign="center";const o=n.padTop-n.fontSmall*.5-2,i=o-n.fontSmall*.5-1,r=o+n.fontSmall*.5+1,c=Math.max(n.fontSmall+.5,i);for(const a of t){const s=a.top-3,l=s>i&&s-n.fontSmall<r;e.fillStyle=a.color,e.fillText(a.text,a.cx,l?c:s)}}function ds(e,t,n,o,i,r,c,a,s){e.font=`500 ${o.fontMain.toFixed(0)}px ${U}`,e.textBaseline="middle";const l=o.padX,f=o.padX+o.labelW,p=r-o.padX,d=o.shaftInnerW/2,u=Math.min(o.shaftInnerW*1.8,(p-f)/2);for(let g=0;g<t.length;g++){const m=t[g];if(m===void 0)continue;const h=n(m.y),b=t[g+1],w=b!==void 0?n(b.y):a;if(e.strokeStyle=br,e.lineWidth=s?2:1,e.beginPath(),s)for(const v of i)e.moveTo(v-u,h+.5),e.lineTo(v+u,h+.5);else{let v=f;for(const S of i){const _=S-d,C=S+d;_>v&&(e.moveTo(v,h+.5),e.lineTo(_,h+.5)),v=C}v<p&&(e.moveTo(v,h+.5),e.lineTo(p,h+.5))}e.stroke();for(let v=0;v<i.length;v++){const S=i[v];if(S===void 0)continue;const _=c.has(v,m.entity_id);e.strokeStyle=_?xr:Mr,e.lineWidth=_?1.4:1,e.beginPath(),e.moveTo(S-d-2,h+.5),e.lineTo(S-d,h+.5),e.moveTo(S+d,h+.5),e.lineTo(S+d+2,h+.5),e.stroke()}const k=s?h:(h+w)/2;e.fillStyle=vr,e.textAlign="right",e.fillText(Yo(e,m.name,o.labelW-4),l+o.labelW-4,k)}}function ps(e,t,n,o,i,r){for(const c of t.stops){if(c.waiting_by_line.length===0)continue;const a=r.get(c.entity_id);if(a===void 0||a.size===0)continue;const s=n(c.y),l=c.waiting_up>=c.waiting_down?Ho:No;for(const f of c.waiting_by_line){if(f.count===0)continue;const p=a.get(f.line);if(p===void 0)continue;const d=i.get(p);if(d===void 0)continue;const u=d.end-d.start;u<=o.figureStride||as(e,d.end-2,s,-1,u,f.count,l,o,c.entity_id)}}}const It=new Map;function ln(e){const t=It.get(e);if(t!==void 0)return t;const n=e.match(/^#?([0-9a-f]{6})$/i);if(!n||n[1]===void 0)return It.set(e,null),null;const o=parseInt(n[1],16),i=[o>>16&255,o>>8&255,o&255];return It.set(e,i),i}function Yt(e,t){const n=ln(e);if(n===null)return e;const[o,i,r]=n,c=a=>t>=0?Math.round(a+(255-a)*t):Math.round(a*(1+t));return`rgb(${c(o)}, ${c(i)}, ${c(r)})`}function Ko(e,t){const n=ln(e);if(n===null)return e;const[o,i,r]=n;return`rgba(${o}, ${i}, ${r}, ${t})`}function Ye(e,t){if(ln(e)!==null&&e.startsWith("#")){const n=Math.round(Math.max(0,Math.min(1,t))*255);return`${e}${n.toString(16).padStart(2,"0")}`}return Ko(e,t)}function Qo(e){let r=e;for(let a=0;a<3;a++){const s=1-r,l=3*s*s*r*.2+3*s*r*r*.2+r*r*r,f=3*s*s*.2+6*s*r*(.2-.2)+3*r*r*(1-.2);if(f===0)break;r-=(l-e)/f,r=Math.max(0,Math.min(1,r))}const c=1-r;return 3*c*c*r*.6+3*c*r*r*1+r*r*r}function us(e,t,n,o,i,r,c,a,s,l=!1){const f=o*.22,p=(i-4)/10.5,d=Math.max(1.2,Math.min(a.figureHeadR,f,p)),u=a.figureStride*(d/a.figureHeadR),g=3,m=2,h=o-g*2,w=Math.max(1,Math.floor((h-16)/u)),k=Math.min(r,w),v=k*u,S=t-v/2+u/2,_=n-m;for(let C=0;C<k;C++){const T=s?.[C]??Q(0,C);cn(e,S+C*u,_,d,c,T)}if(r>k){const C=`+${r-k}`,T=Math.max(8,a.fontSmall-1);e.font=`700 ${T.toFixed(1)}px ${U}`,e.textAlign="right",e.textBaseline="middle";const R=e.measureText(C).width,y=3,I=1.5,M=Math.ceil(R+y*2),x=Math.ceil(T+I*2),F=t+o/2-2,A=n-i+2,B=F-M;e.fillStyle="rgba(15, 15, 18, 0.85)",se(e,B,A,M,x,2),e.fill(),e.fillStyle="#fafafa",e.fillText(C,F-y,A+x/2)}if(l){const C=Math.max(10,Math.min(i*.7,o*.55));e.font=`800 ${C.toFixed(0)}px ${U}`,e.textAlign="center",e.textBaseline="middle";const T=n-i/2;e.fillStyle="rgba(15, 15, 18, 0.6)",e.fillText("F",t,T+1),e.fillStyle="rgba(239, 68, 68, 0.92)",e.fillText("F",t,T)}}const fs=Array.from({length:jt},(e,t)=>Ko(dt.moving,.18*(1-t/jt))),Fn=Object.fromEntries(Object.entries(dt).map(([e,t])=>[e,Yt(t,.18)]));function hs(e,t,n,o,i,r,c){const a=Math.max(2,r.figureHeadR*.9);for(const s of t.cars){if(s.target===void 0)continue;const l=c.get(s.target);if(l===void 0)continue;const f=t.stops[l];if(f===void 0)continue;const p=n.get(s.id);if(p===void 0)continue;const d=i(f.y)-r.carH/2,u=i(s.y)-r.carH/2;Math.abs(u-d)<.5||(e.strokeStyle="rgba(250, 250, 250, 0.5)",e.lineWidth=1,e.beginPath(),e.moveTo(p,u),e.lineTo(p,d),e.stroke(),e.fillStyle=Go,e.beginPath(),e.arc(p,d,a,0,Math.PI*2),e.fill())}}function gs(e,t,n,o,i,r){if(t.phase!=="moving"||Math.abs(t.v)<.1)return;const c=o/2;for(let a=1;a<=jt;a++){const s=r(t.y-t.v*Pr*a);e.fillStyle=fs[a-1]??"rgba(107, 107, 117, 0.06)",e.fillRect(n-c,s-i,o,i)}}function ms(e,t,n,o,i,r,c,a,s){const l=c(t.y),f=l-i,p=o/2,d=dt[t.phase]??"#6b6b75";e.fillStyle=d,e.fillRect(n-p,f,o,i),e.strokeStyle="rgba(10, 12, 16, 0.9)",e.lineWidth=1,e.strokeRect(n-p+.5,f+.5,o-1,i-1),e.strokeStyle=Fn[t.phase]??Fn.unknown,e.beginPath(),e.moveTo(n-p+1,f+1.5),e.lineTo(n+p-1,f+1.5),e.stroke();const u=t.capacity>0&&t.load>=t.capacity*.95;if((t.riders>0||u)&&us(e,n,l,o,i,t.riders,r,a,s,u),t.phase==="door-opening"||t.phase==="loading"||t.phase==="door-closing"){const g=Math.max(o*.2,Math.min(o*.4,8));e.strokeStyle="rgba(250, 250, 250, 0.85)",e.lineWidth=1.5,e.beginPath(),e.moveTo(n-g/2,l-.5),e.lineTo(n+g/2,l-.5),e.stroke()}}const $n=6,bs=3,Rt=4,ve=3,me=2.5,ee=2,vs=12,ys="rgba(37, 37, 48, 0.80)",Ss="#ECECEE",Dn=3,On=.3,ws=140,Wn=.85;function ks(e,t,n,o,i,r,c,a){const s=c.fontSmall+.5;e.font=`500 ${s}px ${U}`,e.textBaseline="middle",Hn(e,"-0.1px");const l=performance.now(),f=Ye(t,.45),p=Ye(t,.5),d=Ye(t,.75),u=[];for(const[m,h]of o){const b=n.get(m);if(b===void 0)continue;const w=i.get(m);if(w===void 0)continue;const k=r(b.y),v=k-c.carH,S=Math.max(1,h.expiresAt-h.bornAt),_=h.expiresAt-l,C=_>S*On?1:Math.max(0,_/(S*On)),T=Math.max(0,l-h.bornAt),R=Math.min(1,T/ws),y=C*R;if(y<=0)continue;const I=e.measureText(h.glyph).width,M=I+Dn+e.measureText(h.text).width+$n*2,x=s+bs*2+2,F=v-ee-me-x,A=k+ee+me+x>a,B=F<2&&!A?"below":"above",X=B==="above"?v-ee-me-x:k+ee+me;let J=w-M/2;const O=2,te=a-M-2;J<O&&(J=O),J>te&&(J=te),u.push({bubble:h,glyphW:I,alpha:y,cx:w,carTop:v,carBottom:k,bubbleW:M,bubbleH:x,side:B,bx:J,by:X,entrance:R})}const g=(m,h)=>!(m.bx+m.bubbleW<=h.bx||h.bx+h.bubbleW<=m.bx||m.by+m.bubbleH<=h.by||h.by+h.bubbleH<=m.by);for(let m=1;m<u.length;m++){const h=u[m];if(h===void 0)continue;let b=!1;for(let _=0;_<m;_++){const C=u[_];if(C!==void 0&&g(h,C)){b=!0;break}}if(!b)continue;const w=h.side==="above"?"below":"above",k=w==="above"?h.carTop-ee-me-h.bubbleH:h.carBottom+ee+me,v={...h,side:w,by:k};let S=!0;for(let _=0;_<m;_++){const C=u[_];if(C!==void 0&&g(v,C)){S=!1;break}}S&&(u[m]=v)}for(const m of u){const{bubble:h,glyphW:b,alpha:w,cx:k,carTop:v,carBottom:S,bubbleW:_,bubbleH:C,side:T,bx:R,by:y,entrance:I}=m,M=T==="above"?v-ee:S+ee,x=Math.min(Math.max(k,R+Rt+ve/2),R+_-Rt-ve/2),F=Qo(I),A=Wn+(1-Wn)*F;e.save(),e.globalAlpha=w,e.translate(x,M),e.scale(A,A),e.translate(-x,-M),_s(e,R,y,_,C,Rt,T,x,M),e.shadowColor=p,e.shadowBlur=vs,e.fillStyle=ys,e.fill(),e.shadowBlur=0,e.shadowColor="transparent",e.strokeStyle=f,e.lineWidth=1,e.stroke();const B=y+C/2,X=R+$n;e.textAlign="left",e.fillStyle=d,e.fillText(h.glyph,X,B),e.fillStyle=Ss,e.fillText(h.text,X+b+Dn,B),e.restore()}Hn(e,"0px")}function _s(e,t,n,o,i,r,c,a,s){const l=Math.min(r,o/2,i/2);e.beginPath(),e.moveTo(t+l,n),c==="below"&&(e.lineTo(a-ve/2,n),e.lineTo(a,s),e.lineTo(a+ve/2,n)),e.lineTo(t+o-l,n),e.arcTo(t+o,n,t+o,n+l,l),e.lineTo(t+o,n+i-l),e.arcTo(t+o,n+i,t+o-l,n+i,l),c==="above"&&(e.lineTo(a+ve/2,n+i),e.lineTo(a,s),e.lineTo(a-ve/2,n+i)),e.lineTo(t+l,n+i),e.arcTo(t,n+i,t,n+i-l,l),e.lineTo(t,n+l),e.arcTo(t,n,t+l,n,l),e.closePath()}function Hn(e,t){e.letterSpacing=t}const Jo={accel:"accel",cruise:"cruise",decel:"decel",idle:"idle"},rt={accel:"#7dd3fc",cruise:"#fbbf24",decel:"#fda4af",idle:"#6b6b75"};function Cs(e,t,n,o,i,r){const c=i/2,a=o-r/2,s=dt[t.phase]??"#6b6b75",l=e.createLinearGradient(n,a,n,a+r);l.addColorStop(0,Yt(s,.14)),l.addColorStop(1,Yt(s,-.18)),e.fillStyle=l,se(e,n-c,a,i,r,Math.min(3,r*.16)),e.fill(),e.strokeStyle="rgba(10, 12, 16, 0.9)",e.lineWidth=1,e.stroke(),e.fillStyle="rgba(245, 158, 11, 0.55)",e.fillRect(n-c+2,a+r*.36,i-4,Math.max(1.5,r*.1))}function Ts(e,t,n,o,i){if(t.length===0)return;const r=7,c=4,a=i.fontSmall+2,s=n/2+8;e.font=`600 ${(i.fontSmall+.5).toFixed(1)}px ${U}`;const l=(d,u)=>{const g=[d.carName,pt(d.altitudeM),Uo(d.velocity),`${Jo[d.phase]} · ${d.layer}`];let m=0;for(const v of g)m=Math.max(m,e.measureText(v).width);const h=m+r*2,b=g.length*a+c*2;let w=u==="right"?d.cx+s:d.cx-s-h;w=Math.max(2,Math.min(o-h-2,w));const k=d.cy-b/2;return{hud:d,lines:g,bx:w,by:k,bubbleW:h,bubbleH:b,side:u}},f=(d,u)=>!(d.bx+d.bubbleW<=u.bx||u.bx+u.bubbleW<=d.bx||d.by+d.bubbleH<=u.by||u.by+u.bubbleH<=d.by),p=[];t.forEach((d,u)=>{let g=l(d,u%2===0?"right":"left");if(p.some(m=>f(g,m))){const m=l(d,g.side==="right"?"left":"right");if(p.every(h=>!f(m,h)))g=m;else{const h=Math.max(...p.map(b=>b.by+b.bubbleH));g={...g,by:h+4}}}p.push(g)});for(const d of p){e.save(),e.fillStyle="rgba(37, 37, 48, 0.92)",se(e,d.bx,d.by,d.bubbleW,d.bubbleH,4),e.fill(),e.fillStyle=rt[d.hud.phase],e.fillRect(d.bx,d.by,2,d.bubbleH),e.strokeStyle="#2a2a35",e.lineWidth=1,se(e,d.bx,d.by,d.bubbleW,d.bubbleH,4),e.stroke(),e.textBaseline="middle",e.textAlign="left";for(let u=0;u<d.lines.length;u++){const g=d.by+c+a*u+a/2,m=d.lines[u]??"";e.fillStyle=u===0||u===3?rt[d.hud.phase]:"rgba(240, 244, 252, 0.95)",e.fillText(m,d.bx+r,g)}e.restore()}}function Es(e,t,n,o,i,r){if(t.length===0)return;const c=18,a=10,s=6,l=5,f=r.fontSmall+2.5,d=s*2+5*f,u=c+s+(d+l)*t.length;e.save();const g=e.createLinearGradient(n,i,n,i+u);g.addColorStop(0,"#252530"),g.addColorStop(1,"#1a1a1f"),e.fillStyle=g,se(e,n,i,o,u,8),e.fill(),e.strokeStyle="#2a2a35",e.lineWidth=1,se(e,n,i,o,u,8),e.stroke(),e.strokeStyle="rgba(255,255,255,0.025)",e.beginPath(),e.moveTo(n+8,i+1),e.lineTo(n+o-8,i+1),e.stroke(),e.fillStyle="#a1a1aa",e.font=`600 ${(r.fontSmall-.5).toFixed(0)}px ${U}`,e.textAlign="left",e.textBaseline="middle",e.fillText("CLIMBERS",n+a,i+c/2+2);let m=i+c+s;for(const h of t){e.fillStyle="rgba(15, 15, 18, 0.55)",se(e,n+6,m,o-12,d,5),e.fill(),e.fillStyle=rt[h.phase],e.fillRect(n+6,m,2,d);const b=n+a+4,w=n+o-a;let k=m+s+f/2;e.font=`600 ${(r.fontSmall+.5).toFixed(1)}px ${U}`,e.fillStyle="#fafafa",e.textAlign="left",e.fillText(h.carName,b,k),e.textAlign="right",e.fillStyle=rt[h.phase],e.font=`600 ${(r.fontSmall-1).toFixed(1)}px ${U}`,e.fillText(Jo[h.phase].toUpperCase(),w,k);const v=h.etaSeconds!==void 0&&Number.isFinite(h.etaSeconds)?Xo(h.etaSeconds):"—",S=[["Altitude",pt(h.altitudeM)],["Velocity",Uo(h.velocity)],["Dest",h.destinationName??"—"],["ETA",v]];e.font=`500 ${(r.fontSmall-.5).toFixed(1)}px ${U}`;for(const[_,C]of S)k+=f,e.textAlign="left",e.fillStyle="#8b8c92",e.fillText(_,b,k),e.textAlign="right",e.fillStyle="#fafafa",e.fillText(C,w,k);m+=d+l}e.restore()}function Is(e,t,n,o,i,r,c,a,s,l,f){l.length=e.cars.length;for(let p=0;p<e.cars.length;p++){const d=e.cars[p];d!==void 0&&(l[p]=d.id)}l.sort((p,d)=>p-d),f.clear();for(let p=0;p<l.length;p++){const d=l[p];d!==void 0&&f.set(d,p)}s.length=e.cars.length;for(let p=0;p<e.cars.length;p++){const d=e.cars[p];if(d===void 0)continue;const u=d.y,g=d.target!==void 0?a.get(d.target):void 0,m=g!==void 0?e.stops[g]:void 0,h=m?zo(u,m.y,d.v,i,r,c):void 0,b=f.get(d.id)??0,w=s[p];w===void 0?s[p]={cx:n,cy:t.toScreenAlt(u),altitudeM:u,velocity:d.v,phase:Rn(d.v,o.get(d.id)??0,i),layer:In(u),carName:`Climber ${String.fromCharCode(65+b)}`,destinationName:m?.name,etaSeconds:h}:(w.cx=n,w.cy=t.toScreenAlt(u),w.altitudeM=u,w.velocity=d.v,w.phase=Rn(d.v,o.get(d.id)??0,i),w.layer=In(u),w.carName=`Climber ${String.fromCharCode(65+b)}`,w.destinationName=m?.name,w.etaSeconds=h)}return s}const _e=[[0,"#1d1a18","#161412"],[12e3,"#161519","#121116"],[5e4,"#0f0f15","#0c0c12"],[8e4,"#0a0a10","#08080d"],[2e5,"#06060a","#040407"]];function Mt(e,t,n){return e+(t-e)*n}function xt(e,t,n){const o=parseInt(e.slice(1),16),i=parseInt(t.slice(1),16),r=Math.round(Mt(o>>16&255,i>>16&255,n)),c=Math.round(Mt(o>>8&255,i>>8&255,n)),a=Math.round(Mt(o&255,i&255,n));return`#${(r<<16|c<<8|a).toString(16).padStart(6,"0")}`}function Rs(e,t){let n=0;for(;n<_e.length-1;n++){const l=_e[n+1];if(l===void 0||e<=l[0])break}const o=_e[n],i=_e[Math.min(n+1,_e.length-1)];if(o===void 0||i===void 0)return"#050810";const r=i[0]-o[0],c=r<=0?0:Math.max(0,Math.min(1,(e-o[0])/r)),a=xt(o[1],i[1],c),s=xt(o[2],i[2],c);return xt(a,s,t)}const Ms=(()=>{const e=[];let t=1333541521;const n=()=>(t=t*1103515245+12345&2147483647,t/2147483647);for(let o=0;o<60;o++){const i=.45+Math.pow(n(),.7)*.55;e.push({altFrac:i,xFrac:n(),size:.3+n()*.9,alpha:.18+n()*.32})}return e})();function xs(e,t,n,o,i){const r=e.createLinearGradient(0,t.shaftBottom,0,t.shaftTop),c=Math.log10(1+t.axisMaxM/1e3),a=[0,.05,.15,.35,.6,1];for(const l of a){const f=1e3*(10**(l*c)-1);r.addColorStop(l,Rs(f,i))}e.fillStyle=r,e.fillRect(n,t.shaftTop,o-n,t.shaftBottom-t.shaftTop),e.save(),e.beginPath(),e.rect(n,t.shaftTop,o-n,t.shaftBottom-t.shaftTop),e.clip();for(const l of Ms){const f=t.axisMaxM*l.altFrac;if(f<8e4)continue;const p=t.toScreenAlt(f),d=n+l.xFrac*(o-n),u=l.alpha*(.7+.3*i);e.fillStyle=`rgba(232, 232, 240, ${u.toFixed(3)})`,e.beginPath(),e.arc(d,p,l.size,0,Math.PI*2),e.fill()}e.restore();const s=Lr(t.axisMaxM);e.font='500 10px system-ui, -apple-system, "Segoe UI", sans-serif',e.textBaseline="middle",e.textAlign="left";for(const l of s){const f=t.toScreenAlt(l.altitudeM);f<t.shaftTop||f>t.shaftBottom||(e.strokeStyle="rgba(200, 220, 255, 0.07)",e.lineWidth=1,e.beginPath(),e.moveTo(n,f),e.lineTo(o,f),e.stroke(),e.fillStyle="rgba(190, 210, 240, 0.30)",e.fillText(l.label,n+4,f-6))}}function As(e,t,n,o){const r=o-28,c=e.createLinearGradient(0,r,0,o);c.addColorStop(0,"rgba(0,0,0,0)"),c.addColorStop(.6,"rgba(245, 158, 11, 0.06)"),c.addColorStop(1,"rgba(245, 158, 11, 0.10)"),e.fillStyle=c,e.fillRect(t,r,n-t,28),e.strokeStyle=Ye("#f59e0b",.2),e.lineWidth=1,e.beginPath(),e.moveTo(t,o+.5),e.lineTo(n,o+.5),e.stroke()}function Ps(e,t,n){e.strokeStyle="rgba(160, 165, 180, 0.08)",e.lineWidth=3,e.beginPath(),e.moveTo(t,n.shaftTop),e.lineTo(t,n.shaftBottom),e.stroke(),e.strokeStyle="rgba(180, 188, 205, 0.40)",e.lineWidth=1,e.beginPath(),e.moveTo(t,n.shaftTop),e.lineTo(t,n.shaftBottom),e.stroke()}function Ls(e,t,n,o){const i=Math.max(5,o.figureHeadR*2.4);e.save(),e.strokeStyle="rgba(180, 188, 205, 0.18)",e.lineWidth=1,e.setLineDash([2,3]),e.beginPath(),e.moveTo(t,n-18),e.lineTo(t,n-i),e.stroke(),e.setLineDash([]),e.fillStyle="#2a2a35",e.strokeStyle="rgba(180, 188, 205, 0.45)",e.lineWidth=1,e.beginPath();for(let r=0;r<6;r++){const c=-Math.PI/2+r*Math.PI/3,a=t+Math.cos(c)*i,s=n+Math.sin(c)*i;r===0?e.moveTo(a,s):e.lineTo(a,s)}e.closePath(),e.fill(),e.stroke(),e.font=`500 ${(o.fontSmall-1).toFixed(0)}px system-ui, -apple-system, "Segoe UI", sans-serif`,e.fillStyle="rgba(160, 165, 180, 0.65)",e.textAlign="left",e.textBaseline="middle",e.fillText("Counterweight",t+i+6,n),e.restore()}function Bs(e,t,n,o,i,r,c){e.font=`${i.fontMain.toFixed(0)}px ui-sans-serif, system-ui, sans-serif`,e.textBaseline="middle";for(const a of t.stops){const s=n.toScreenAlt(a.y);if(s<n.shaftTop||s>n.shaftBottom)continue;const l=36;e.strokeStyle="rgba(220, 230, 245, 0.8)",e.lineWidth=1.6,e.beginPath(),e.moveTo(o-l/2,s),e.lineTo(o-5,s),e.moveTo(o+5,s),e.lineTo(o+l/2,s),e.stroke(),e.strokeStyle="rgba(160, 180, 210, 0.55)",e.lineWidth=1,e.beginPath(),e.moveTo(o-l/2,s),e.lineTo(o-5,s-5),e.moveTo(o+l/2,s),e.lineTo(o+5,s-5),e.stroke(),e.fillStyle="rgba(220, 230, 245, 0.95)",e.textAlign="right",e.fillText(Yo(e,a.name,c-4),r+c-4,s-1),e.fillStyle="rgba(160, 178, 210, 0.7)",e.font=`${(i.fontSmall-.5).toFixed(0)}px system-ui, -apple-system, "Segoe UI", sans-serif`,e.fillText(pt(a.y),r+c-4,s+10),e.font=`${i.fontMain.toFixed(0)}px ui-sans-serif, system-ui, sans-serif`}}function Fs(e,t,n){const o=Math.max(n.counterweightAltitudeM,1),i=Math.log10(1+o/1e3);return{axisMaxM:o,shaftTop:e,shaftBottom:t,toScreenAlt:r=>{const c=Math.log10(1+Math.max(0,r)/1e3),a=i<=0?0:Math.max(0,Math.min(1,c/i));return t-a*(t-e)}}}function $s(e,t,n,o,i,r,c){const a=Math.max(2,c.figureHeadR*.9);for(const s of t.cars){if(s.target===void 0)continue;const l=r.get(s.target);if(l===void 0)continue;const f=t.stops[l];if(f===void 0)continue;const p=i.get(s.id);if(p===void 0)continue;const d=n.toScreenAlt(f.y);Math.abs(p-d)<.5||(e.strokeStyle="rgba(250, 250, 250, 0.45)",e.lineWidth=1,e.beginPath(),e.moveTo(o,p),e.lineTo(o,d),e.stroke(),e.fillStyle=Go,e.beginPath(),e.arc(o,d,a,0,Math.PI*2),e.fill())}}function Ds(e){const n=e%240/240;return(1-Math.cos(n*Math.PI*2))*.5}function Os(e,t,n,o,i,r,c){c.firstDrawAt===0&&(c.firstDrawAt=performance.now());const a=(performance.now()-c.firstDrawAt)/1e3,s=r.showDayNight?Ds(a):.5,l=n>=520&&o>=360,f=Math.min(120,Math.max(72,n*.16)),p=l?Math.min(220,Math.max(160,n*.24)):0,d=l?14:0,u=i.padX,g=u+f+4,m=n-i.padX-p-d,h=(g+m)/2,b=12,w=i.padTop+24,k=o-i.padBottom-18,v=Fs(w,k,r);xs(e,v,g+b,m-b,s),As(e,g+b,m-b,k),Ps(e,h,v),Ls(e,h,v.shaftTop,i),Bs(e,t,v,h,i,u,f);const S=Math.max(20,Math.min(34,m-g-8)),_=Math.max(16,Math.min(26,S*.72));i.carH=_,i.carW=S;const C=c.carCenters,T=c.stopIdxById;C.clear(),T.clear();for(let y=0;y<t.stops.length;y++){const I=t.stops[y];I!==void 0&&T.set(I.entity_id,y)}for(const y of t.cars)C.set(y.id,v.toScreenAlt(y.y));$s(e,t,v,h,C,T,i);for(const y of t.cars){const I=C.get(y.id);I!==void 0&&Cs(e,y,h,I,S,_)}const R=Is(t,v,h,c.prevVelocity,c.maxSpeed,c.acceleration,c.deceleration,T,c.hudBuf,c.idSortBuf,c.idRankBuf);R.sort((y,I)=>I.altitudeM-y.altitudeM),Ts(e,R,S,n-p-d,i),l&&Es(e,R,n-i.padX-p,p,w,i);for(const y of t.cars)c.prevVelocity.set(y.id,y.v);if(c.prevVelocity.size>t.cars.length)for(const y of c.prevVelocity.keys())C.has(y)||c.prevVelocity.delete(y)}const Ws=1e6;function Zo(e,t){return e*Ws+t}function Hs(e){return{has:(t,n)=>e.has(Zo(t,n))}}function Ns(e){const t=Math.max(0,Math.min(1,(e-320)/580)),n=(o,i)=>o+(i-o)*t;return{padX:n(6,14),padTop:n(22,30),padBottom:n(10,14),labelW:n(62,120),figureGutterW:n(40,70),gutterGap:n(3,5),shaftInnerW:n(28,52),minShaftInnerW:n(22,28),maxShaftInnerW:88,shaftSpacing:n(3,6),carW:n(22,44),carH:n(32,56),fontMain:n(10,12),fontSmall:n(9,10),carDotR:n(1.6,2.2),figureHeadR:n(2,2.8),figureStride:n(5.6,8)}}function Nn(e,t){let n,o=1/0;for(const i of e){const r=Math.abs(i.y-t);r<o&&(o=r,n=i)}return n!==void 0?{stop:n,dist:o}:void 0}const qs=.8,Gs=2;function Us(e,t,n){const o=performance.now();for(const i of t){const r=o-i.bornAt;if(r<0)continue;const c=Math.min(1,Math.max(0,r/i.duration)),a=Qo(c),s=i.startX+(i.endX-i.startX)*a,l=Math.sin(a*Math.PI*Gs*2)*qs,f=i.floorY+l,p=Xs(i.kind,c,a);if(p<=0)continue;const d=e.globalAlpha;e.globalAlpha=p,cn(e,s,f,n.figureHeadR,i.color,i.variant),e.globalAlpha=d}}function Xs(e,t,n){return e==="board"?t<.75?1:Math.max(0,1-(t-.75)/.25):e==="alight"?t<.2?t/.2:t>.6?Math.max(0,1-(t-.6)/.4):1:.7*(1-n)**1.2}function zs(e,t){const{count:n,enablePairs:o,halfPairW:i,now:r,stagger:c,duration:a,originX:s,endX:l,floorY:f,color:p}=t;let d=0,u=0;for(;d<n;){const g=o&&d+1<n?2:1;for(let m=0;m<g;m++){const h=g===2?m===0?-i:i:0;e.push({kind:"board",bornAt:r+u*c,duration:a,startX:s+h,endX:l+h,floorY:f,color:p,variant:Q(t.stopId,d+m+t.dirOffset)})}d+=g,u++}}function js(e,t){const{count:n,now:o,stagger:i,duration:r,startX:c,endX:a,floorY:s,color:l,stopId:f}=t;for(let p=0;p<n;p++)e.push({kind:"abandon",bornAt:o+p*i,duration:r,startX:c,endX:a,floorY:s,color:l,variant:Q(f,2e4+p)})}function Vs(e,t){const{count:n,enablePairs:o,halfPairW:i,now:r,stagger:c,duration:a,startX:s,endX:l,floorY:f,color:p}=t;let d=0,u=0;for(;d<n;){const g=o&&d+1<n?2:1;for(let m=0;m<g;m++){const h=d+m,b=g===2?m===0?-i:i:0;e.push({kind:"alight",bornAt:r+u*c,duration:a,startX:s+b,endX:l+b,floorY:f,color:p,variant:t.variants[t.variants.length-1-h]??Q(t.carId,h)})}d+=g,u++}}class ei{#e;#n;#t=window.devicePixelRatio||1;#i;#l=null;#a=-1;#c=new Map;#d;#r=new Map;#s=new Map;#o=[];#p=null;#u=null;#k=new Map;#P=new Map;#L=new Map;#B=[];#F=[];#$=new Map;#m=1;#b=1;#v=1;#_=0;#y=0;#f=new Map;#C=new Map;#D=new Map;#S=new Map;#T=[];#E=new Map;#I=new Set;#O=Hs(this.#I);#W=[];#H=[];#N=[];#q=new Map;#R=new Map;#G=new Map;#M=new Map;#U=[];#X=[];#z=[];#j=new Map;constructor(t,n){this.#e=t;const o=t.getContext("2d");if(!o)throw new Error("2D context unavailable");this.#n=o,this.#d=n,this.#w(),this.#i=()=>{this.#w()},window.addEventListener("resize",this.#i)}dispose(){window.removeEventListener("resize",this.#i),this.#x()}get canvas(){return this.#e}setTetherConfig(t){this.#p=t,this.#A()}setAirportConfig(t){this.#u=t,this.#A(),t!==null?this.#V():this.#x()}#g=new Br;#h=null;#V(){if(this.#h!==null)return;const t=o=>{const i=this.#e.getBoundingClientRect(),r=o.clientX-i.left,c=o.clientY-i.top,a=Math.max(40,Math.min(i.width,i.height)*.07);this.#g.setHovered(this.#g.pick(r,c,a))},n=()=>{this.#g.setHovered(void 0)};this.#e.addEventListener("pointermove",t),this.#e.addEventListener("pointerleave",n),this.#h={move:t,leave:n}}#x(){this.#h!==null&&(this.#e.removeEventListener("pointermove",this.#h.move),this.#e.removeEventListener("pointerleave",this.#h.leave),this.#h=null,this.#g.setHovered(void 0))}#A(){this.#k.clear(),this.#y=0,this.#f.clear()}setPhysics(t,n,o,i){Number.isFinite(t)&&t>0&&(this.#m=t),Number.isFinite(n)&&n>0&&(this.#b=n),Number.isFinite(o)&&o>0&&(this.#v=o),Number.isFinite(i)&&i>0&&(this.#_=i)}pushAssignment(t,n,o){let i=this.#f.get(t);i===void 0&&(i=new Map,this.#f.set(t,i)),i.set(o,n)}#w(){this.#t=window.devicePixelRatio||1;const{clientWidth:t,clientHeight:n}=this.#e;if(t===0||n===0)return;const o=t*this.#t,i=n*this.#t;(this.#e.width!==o||this.#e.height!==i)&&(this.#e.width=o,this.#e.height=i),this.#n.setTransform(this.#t,0,0,this.#t,0,0)}#Y(t,n){const o=this.#T.pop();return o!==void 0?(o.start=t,o.end=n,o):{start:t,end:n}}#K(){for(const t of this.#S.values())this.#T.push(t);this.#S.clear()}draw(t,n,o,i=0){this.#w();const{clientWidth:r,clientHeight:c}=this.#e,a=this.#n;if(a.clearRect(0,0,r,c),t.stops.length===0||r===0||c===0)return;r!==this.#a&&(this.#l=Ns(r),this.#a=r);const s=this.#l;if(s===null)return;if(this.#u!==null){Jr(a,t,r,c,this.#u,i,this.#d,{maxSpeed:this.#m,acceleration:this.#b,deceleration:this.#v,weightCapacity:this.#_},this.#g);return}if(this.#p!==null){this.#Q(t,r,c,s,n,o,this.#p);return}const l=t.stops.length===2,f=this.#C;f.clear();for(const E of t.cars)f.set(E.id,E);const p=this.#z;p.length=t.stops.length;for(let E=0;E<t.stops.length;E++)p[E]=t.stops[E];p.sort((E,P)=>E.y-P.y);const d=this.#U;d.length=p.length;for(let E=0;E<p.length;E++){const P=p[E];d[E]=P===void 0?0:P.y}const u=t.stops[0];if(u===void 0)return;let g=u.y,m=u.y;for(let E=1;E<t.stops.length;E++){const P=t.stops[E];if(P===void 0)continue;const D=P.y;D<g&&(g=D),D>m&&(m=D)}const h=d.length>=3?(d.at(-1)??0)-(d.at(-2)??0):1,w=g-1,k=m+h,v=Math.max(k-w,1e-4),S=l?18:0;let _,C;if(l)_=s.padTop+S,C=c-s.padBottom-S;else{let E=1/0;for(let ne=1;ne<d.length;ne++){const We=d[ne],He=d[ne-1];if(We===void 0||He===void 0)continue;const we=We-He;we>0&&we<E&&(E=we)}Number.isFinite(E)||(E=1);const D=48/E,z=Math.max(0,c-s.padTop-s.padBottom)/v,Y=Math.min(z,D),ue=v*Y;C=c-s.padBottom,_=C-ue}const T=E=>C-(E-w)/v*(C-_),R=this.#c;R.forEach(E=>E.length=0);for(const E of t.cars){const P=R.get(E.line);P?P.push(E):R.set(E.line,[E])}const y=this.#X;y.length=0;for(const E of R.keys())y.push(E);y.sort((E,P)=>E-P);let I=0;for(const E of y)I+=R.get(E)?.length??0;const M=Math.max(0,r-2*s.padX-s.labelW),x=s.figureStride*2,F=s.shaftSpacing*Math.max(I-1,0),B=(M-F)/Math.max(I,1),X=l?34:s.maxShaftInnerW,O=Math.max(s.minShaftInnerW,Math.min(X,B*.55)),te=Math.max(0,Math.min(B-O,x+s.figureStride*4)),un=Math.max(14,O-6);let de=1/0;if(t.stops.length>=2)for(let E=1;E<d.length;E++){const P=d[E-1],D=d[E];if(P===void 0||D===void 0)continue;const H=T(P)-T(D);H>0&&H<de&&(de=H)}const yi=T(m)-2,Si=Number.isFinite(de)?de:s.carH,wi=l?s.carH:Si,ki=Math.max(14,Math.min(wi,yi));if(!l&&Number.isFinite(de)){const E=Math.max(1.5,Math.min(de*.067,4)),P=s.figureStride*(E/s.figureHeadR);s.figureHeadR=E,s.figureStride=P}s.shaftInnerW=O,s.carW=un,s.carH=ki;const _i=s.padX+s.labelW,Ci=O+te,Oe=this.#W;Oe.length=0;const pe=this.#D;pe.clear(),this.#K();const gt=this.#S;let fn=0;for(const E of y){const P=R.get(E)??[];for(const D of P){const H=_i+fn*(Ci+s.shaftSpacing),z=H,Y=H+te,ue=Y+O/2;Oe.push(ue),pe.set(D.id,ue),gt.set(D.id,this.#Y(z,Y)),fn++}}const mt=this.#E;mt.clear();for(let E=0;E<t.stops.length;E++){const P=t.stops[E];P!==void 0&&mt.set(P.entity_id,E)}const hn=this.#I;hn.clear();{let E=0;for(const P of y){const D=R.get(P)??[];for(const H of D){if(H.phase==="loading"||H.phase==="door-opening"||H.phase==="door-closing"){const z=Nn(t.stops,H.y);z!==void 0&&z.dist<.5&&hn.add(Zo(E,z.stop.entity_id))}E++}}}const bt=this.#q,vt=this.#R,yt=this.#G,St=this.#M;bt.clear(),vt.clear(),yt.clear(),St.clear();const wt=this.#H;wt.length=0;const kt=this.#N;kt.length=0;let gn=0;for(let E=0;E<y.length;E++){const P=y[E];if(P===void 0)continue;const D=R.get(P)??[],H=yr[E]??wr,z=Sr[E]??kr,Y=_r[E]??1,ue=Ir[E]??Rr,ne=Math.max(14,O*Y),We=Math.max(10,un*Y),He=Math.max(10,s.carH),we=E===2?Tr:E===3?Er:Et;let Ne=1/0,_t=-1/0,qe=1/0;for(const Z of D){bt.set(Z.id,ne),vt.set(Z.id,We),yt.set(Z.id,He),St.set(Z.id,we);const fe=Oe[gn];if(fe===void 0)continue;const mn=Number.isFinite(Z.min_served_y)&&Number.isFinite(Z.max_served_y),Ct=mn?Math.max(_,T(Z.max_served_y)-s.carH-2):_,Ti=mn?Math.min(C,T(Z.min_served_y)+2):C;wt.push({cx:fe,top:Ct,bottom:Ti,fill:H,frame:z,width:ne}),fe<Ne&&(Ne=fe),fe>_t&&(_t=fe),Ct<qe&&(qe=Ct),gn++}y.length>1&&Number.isFinite(Ne)&&Number.isFinite(qe)&&kt.push({cx:(Ne+_t)/2,top:qe,text:Cr[E]??`Line ${E+1}`,color:ue})}cs(a,wt),ls(a,kt,s),ds(a,p,T,s,Oe,r,this.#O,_,l),ps(a,t,T,s,gt,this.#f),hs(a,t,pe,bt,T,s,mt);for(const E of t.cars){const P=pe.get(E.id);if(P===void 0)continue;const D=vt.get(E.id)??s.carW,H=yt.get(E.id)??s.carH,z=St.get(E.id)??Et,Y=this.#r.get(E.id);gs(a,E,P,D,H,T),ms(a,E,P,D,H,z,T,s,Y?.roster)}this.#J(t,pe,gt,T,s,n),Us(a,this.#o,s),o&&o.size>0&&ks(a,this.#d,f,o,pe,T,s,r)}#Q(t,n,o,i,r,c,a){const s={prevVelocity:this.#k,maxSpeed:this.#m,acceleration:this.#b,deceleration:this.#v,firstDrawAt:this.#y,carCenters:this.#P,stopIdxById:this.#L,hudBuf:this.#B,idSortBuf:this.#F,idRankBuf:this.#$};Os(this.#n,t,n,o,i,a,s),this.#y=s.firstDrawAt}#J(t,n,o,i,r,c){const a=performance.now(),s=Math.max(1,c),l=Ar/s,f=80/s,p=Math.max(1.5,Math.min(2.5,r.figureStride*.45)),d=this.#j;d.clear();for(const u of t.cars){const g=this.#r.get(u.id),m=n.get(u.id),h=Nn(t.stops,u.y),b=u.phase==="loading"&&h!==void 0&&h.dist<.5?h.stop:void 0,w=b!==void 0&&b.waiting_up>=b.waiting_down,k=w?0:1e4;if(g&&m!==void 0&&b!==void 0){const S=u.riders-g.riders;if(S>0&&d.set(b.entity_id,(d.get(b.entity_id)??0)+S),S!==0){const _=i(b.y),C=this.#R.get(u.id)??r.carW,T=C>=r.figureStride*3,R=Math.min(Math.abs(S),6);if(S>0){const y=o.get(u.id),I=y!==void 0?y.end-2:m-20,M=w?Ho:No,x=this.#f.get(b.entity_id);x!==void 0&&(x.delete(u.line),x.size===0&&this.#f.delete(b.entity_id)),zs(this.#o,{count:R,enablePairs:T,halfPairW:p,now:a,stagger:f,duration:l,originX:I,endX:m,floorY:_,color:M,stopId:b.entity_id,dirOffset:k})}else{const y=this.#M.get(u.id)??Et,I=m+C/2+14,M=g.roster.slice(Math.max(0,g.roster.length-R));Vs(this.#o,{count:R,enablePairs:T,halfPairW:p,now:a,stagger:f,duration:l,startX:m,endX:I,floorY:_,color:y,variants:M,carId:u.id})}}}let v;if(g){const S=u.riders-g.riders;if(S===0)v=g.roster;else if(v=g.roster.slice(),S>0&&b!==void 0)for(let _=0;_<S;_++)v.push(Q(b.entity_id,_+k));else if(S>0)for(let _=0;_<S;_++)v.push(Q(u.id,v.length+_));else v.splice(v.length+S,-S)}else{v=[];for(let S=0;S<u.riders;S++)v.push(Q(u.id,S))}for(;v.length>u.riders;)v.pop();for(;v.length<u.riders;)v.push(Q(u.id,v.length));this.#r.set(u.id,{riders:u.riders,roster:v})}for(const u of t.stops){const g=u.waiting_up+u.waiting_down,m=this.#s.get(u.entity_id);if(m){const h=m.waiting-g,b=d.get(u.entity_id)??0,w=Math.max(0,h-b);w>0&&js(this.#o,{count:Math.min(w,4),now:a,stagger:f,duration:l*2.2,startX:r.padX+r.labelW+20,endX:r.padX+r.labelW-16,floorY:i(u.y),color:qo,stopId:u.entity_id})}this.#s.set(u.entity_id,{waiting:g})}{let u=0;for(let g=0;g<this.#o.length;g++){const m=this.#o[g];m!==void 0&&a-m.bornAt<=m.duration&&(this.#o[u++]=m)}this.#o.length=u}if(this.#r.size>t.cars.length)for(const u of this.#r.keys())this.#C.has(u)||this.#r.delete(u);if(this.#s.size>t.stops.length)for(const u of this.#s.keys())this.#E.has(u)||this.#s.delete(u)}}const Ys="#7dd3fc",Ks="#fda4af";async function qn(e,t,n,o,i){const r=xi(o,i),c=await sn.create(r,t,n),a=new ei(e.canvas,e.accent);if(a.setTetherConfig(o.tether??null),a.setAirportConfig(o.airport??null),o.tether||o.airport){const l=rn(o,i);a.setPhysics(l.maxSpeed,l.acceleration,l.deceleration,l.weightCapacity)}const s=e.canvas.parentElement;if(s){const l=o.stops.length,p=o.tether?640:o.airport!==void 0?Math.max(180,Math.min(380,window.innerWidth*.3)):Math.max(200,l*16);s.style.setProperty("--shaft-min-h",`${p}px`)}return{strategy:t,sim:c,renderer:a,scenario:o,accent:e.accent,metricsEl:e.metrics,modeEl:e.mode,metricHistory:{avg_wait_s:[],max_wait_s:[],delivered:[],abandoned:[],utilization:[]},latestMetrics:null,bubbles:new Map}}function Ce(e){e?.sim.dispose(),e?.renderer.dispose()}function ti(e,t){e.paneA&&t(e.paneA),e.paneB&&t(e.paneB)}const Qs=["avg_wait_s","max_wait_s","delivered","abandoned","utilization"],Js=120;function Gn(e,t,n,o){const i=e.sim.metrics();e.latestMetrics=i;for(const c of Qs){const a=e.metricHistory[c];a.push(i[c]),a.length>Js&&a.shift()}const r=performance.now();for(const[c,a]of e.bubbles)a.expiresAt<=r&&e.bubbles.delete(c);e.renderer.draw(t,n,e.bubbles,o)}const Zs={"elevator-assigned":1400,"elevator-arrived":1200,"elevator-repositioning":1600,"door-opened":550,"rider-boarded":850,"rider-exited":1600},ea=1e3;function ta(e,t,n){const o=performance.now(),i=new Map;for(const c of n.stops)i.set(c.entity_id,c.name);const r=c=>i.get(c)??`stop #${c}`;for(const c of t){const a=na(c,r);if(a===null)continue;const s=c.elevator;if(s===void 0)continue;const l=Zs[c.kind]??ea;e.bubbles.set(s,{glyph:a.glyph,text:a.text,bornAt:o,expiresAt:o+l})}}function na(e,t){switch(e.kind){case"elevator-assigned":return{glyph:"›",text:`To ${t(e.stop)}`};case"elevator-repositioning":return{glyph:"↻",text:`Reposition to ${t(e.stop)}`};case"elevator-arrived":return{glyph:"●",text:`At ${t(e.stop)}`};case"door-opened":return{glyph:"◌",text:"Doors open"};case"rider-boarded":return{glyph:"+",text:"Boarding"};case"rider-exited":return{glyph:"↓",text:`Off at ${t(e.stop)}`};default:return null}}const oa={Idle:"Quiet",UpPeak:"Morning rush",InterFloor:"Mixed",DownPeak:"Evening rush"};function Un(e){const t=e.sim.trafficMode();e.modeEl.dataset.mode!==t&&(e.modeEl.dataset.mode=t,e.modeEl.textContent=oa[t],e.modeEl.title=t)}function ia(){const e=a=>{const s=document.getElementById(a);if(!s)throw new Error(`missing element #${a}`);return s},t=a=>document.getElementById(a),n=(a,s)=>({root:e(`pane-${a}`),canvas:e(`shaft-${a}`),name:e(`name-${a}`),mode:e(`mode-${a}`),desc:e(`desc-${a}`),metrics:e(`metrics-${a}`),trigger:e(`strategy-trigger-${a}`),popover:e(`strategy-popover-${a}`),repoTrigger:e(`repo-trigger-${a}`),repoName:e(`repo-name-${a}`),repoPopover:e(`repo-popover-${a}`),accent:s,which:a}),o=a=>{const s=document.querySelector(`.tweak-row[data-key="${a}"]`);if(!s)throw new Error(`missing tweak row for ${a}`);const l=p=>{const d=s.querySelector(p);if(!d)throw new Error(`missing ${p} in tweak row ${a}`);return d},f=p=>s.querySelector(p);return{root:s,value:l(".tweak-value"),defaultV:l(".tweak-default-v"),dec:l(".tweak-dec"),inc:l(".tweak-inc"),reset:l(".tweak-reset"),trackFill:f(".tweak-track-fill"),trackDefault:f(".tweak-track-default"),trackThumb:f(".tweak-track-thumb")}},i={};for(const a of Se)i[a]=o(a);const r={scenarioCards:e("scenario-cards"),compareToggle:e("compare"),seedInput:e("seed"),seedShuffleBtn:e("seed-shuffle"),speedInput:e("speed"),speedLabel:e("speed-label"),intensityInput:e("traffic"),intensityLabel:e("traffic-label"),playBtn:e("play"),resetBtn:e("reset"),shareBtn:e("share"),tweakBtn:e("tweak"),tweakPanel:e("tweak-panel"),tweakResetAllBtn:e("tweak-reset-all"),tweakRows:i,layout:e("layout"),loader:e("loader"),toast:e("toast"),phaseStrip:t("phase-strip"),phaseLabel:t("phase-label"),phaseProgress:t("phase-progress-fill"),shortcutsBtn:e("shortcuts"),shortcutSheet:e("shortcut-sheet"),shortcutSheetClose:e("shortcut-sheet-close"),paneA:n("a",Ys),paneB:n("b",Ks)};or(r);const c=document.getElementById("controls-bar");return c&&new ResizeObserver(([s])=>{if(!s)return;const l=Math.ceil(s.borderBoxSize[0]?.blockSize??s.contentRect.height);document.documentElement.style.setProperty("--controls-bar-h",`${l}px`)}).observe(c),r}const ra="modulepreload",sa=function(e,t){return new URL(e,t).href},Xn={},st=function(t,n,o){let i=Promise.resolve();if(n&&n.length>0){let c=function(f){return Promise.all(f.map(p=>Promise.resolve(p).then(d=>({status:"fulfilled",value:d}),d=>({status:"rejected",reason:d}))))};const a=document.getElementsByTagName("link"),s=document.querySelector("meta[property=csp-nonce]"),l=s?.nonce||s?.getAttribute("nonce");i=c(n.map(f=>{if(f=sa(f,o),f in Xn)return;Xn[f]=!0;const p=f.endsWith(".css"),d=p?'[rel="stylesheet"]':"";if(!!o)for(let m=a.length-1;m>=0;m--){const h=a[m];if(h.href===f&&(!p||h.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${f}"]${d}`))return;const g=document.createElement("link");if(g.rel=p?"stylesheet":ra,p||(g.as="script"),g.crossOrigin="",g.href=f,l&&g.setAttribute("nonce",l),document.head.appendChild(g),p)return new Promise((m,h)=>{g.addEventListener("load",m),g.addEventListener("error",()=>h(new Error(`Unable to preload CSS for ${f}`)))})}))}function r(c){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=c,window.dispatchEvent(a),!a.defaultPrevented)throw c}return i.then(c=>{for(const a of c||[])a.status==="rejected"&&r(a.reason);return t().catch(r)})};class ni extends Error{location;constructor(t,n){super(t),this.name="ControllerError",this.location=n}}class oi extends Error{}const aa=1e3;async function ca(e){const t=(await st(async()=>{const{default:i}=await import("./worker-CnxnAsO7.js");return{default:i}},[],import.meta.url)).default,n=new t,o=new la(n);try{await o.init(e)}catch(i){throw o.dispose(),i}return o}class la{#e;#n=new Map;#t=1;#i=!1;constructor(t){this.#e=t,this.#e.addEventListener("message",this.#o),this.#e.addEventListener("error",this.#s),this.#e.addEventListener("messageerror",this.#s)}async init(t){await this.#r({kind:"init",id:this.#c(),payload:this.#d(t)})}async tick(t,n){const o=n?.wantVisuals??!1;return this.#l({kind:"tick",id:this.#c(),ticks:t,...o?{wantVisuals:!0}:{}},n?.timeoutMs)}async spawnRider(t,n,o,i,r){return this.#l({kind:"spawn-rider",id:this.#c(),origin:t,destination:n,weight:o,...i!==void 0?{patienceTicks:i}:{}},r?.timeoutMs)}async stageEvent(t,n){await this.#l({kind:"stage-event",id:this.#c(),event:t},n?.timeoutMs)}async setStrategy(t){await this.#r({kind:"set-strategy",id:this.#c(),strategy:t})}async loadController(t,n){const o=n?.unlockedApi??null;await this.#l({kind:"load-controller",id:this.#c(),source:t,unlockedApi:o},n?.timeoutMs)}async#l(t,n=aa){const o=this.#r(t);o.catch(()=>{});let i;const r=new Promise((c,a)=>{i=setTimeout(()=>{a(new oi(`Your code did not finish within ${n/1e3} s. Look for a loop that never ends.`))},n)});try{return await Promise.race([o,r])}finally{i!==void 0&&clearTimeout(i)}}async reset(t){await this.#r({kind:"reset",id:this.#c(),payload:this.#d(t)})}dispose(){this.#i||(this.#i=!0,this.#e.removeEventListener("message",this.#o),this.#e.removeEventListener("error",this.#s),this.#e.removeEventListener("messageerror",this.#s),this.#e.terminate(),this.#a(new Error("WorkerSim disposed")))}#a(t){for(const n of this.#n.values())n.reject(t);this.#n.clear()}#c(){return this.#t++}#d(t){const n=new URL("pkg/elevator_wasm.js",document.baseURI).href,o=new URL("pkg/elevator_wasm_bg.wasm",document.baseURI).href;return{configRon:t.configRon,strategy:t.strategy,wasmJsUrl:n,wasmBgUrl:o,...t.reposition!==void 0?{reposition:t.reposition}:{}}}async#r(t){if(this.#i)throw new Error("WorkerSim disposed");return new Promise((n,o)=>{this.#n.set(t.id,{resolve:n,reject:o}),this.#e.postMessage(t)})}#s=t=>{const n=t.message,o=typeof n=="string"&&n.length>0?n:"worker errored before responding";this.#i=!0,this.#e.terminate(),this.#a(new Error(o))};#o=t=>{const n=t.data,o=this.#n.get(n.id);if(o)switch(this.#n.delete(n.id),n.kind){case"ok":o.resolve(void 0);return;case"tick-result":o.resolve(n.result);return;case"spawn-result":n.error!==null?o.reject(new Error(n.error)):o.resolve(n.riderId);return;case"error":{const i=n.line!==void 0&&n.column!==void 0?{line:n.line,column:n.column}:null;o.reject(i!==null?new ni(n.message,i):new Error(n.message));return}default:{const i=n.kind;o.reject(new Error(`WorkerSim: unknown reply kind "${String(i)}"`));return}}}}const da=`// Quest curriculum — sim global declaration.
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
  /** Hold the car's doors open for extra ticks. */
  holdDoor(carRef: Ref, ticks: number): void;
  /** Release a holdDoor; doors close on the next loading-complete tick. */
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
`,zn="quest-runtime";let At=null,be=null;async function pa(){return At||be||(be=(async()=>{await ua();const e=await st(()=>import("./editor.main-CJtNOZwl.js").then(t=>t.b),__vite__mapDeps([0,1]),import.meta.url);return At=e,e})(),be.catch(()=>{be=null}),be)}async function ua(){const[{default:e},{default:t}]=await Promise.all([st(()=>import("./ts.worker-CiBnZy-4.js"),[],import.meta.url),st(()=>import("./editor.worker-CXt_Dwf_.js"),[],import.meta.url)]);globalThis.MonacoEnvironment={getWorker(n,o){return o==="typescript"||o==="javascript"?new e:new t}}}function fa(e){const n=e.languages.typescript?.typescriptDefaults;n&&(n.setCompilerOptions({target:7,module:99,lib:["esnext"],allowJs:!0,checkJs:!1,noImplicitAny:!1,strict:!1,noUnusedLocals:!1,noUnusedParameters:!1,noImplicitReturns:!1,allowNonTsExtensions:!0}),n.addExtraLib(da,"ts:filename/quest-sim-globals.d.ts"))}function ha(e){e.editor.defineTheme("quest-warm-dark",{base:"vs-dark",inherit:!0,rules:[],colors:{"editor.background":"#0f0f12","editor.foreground":"#fafafa","editorLineNumber.foreground":"#6b6b75","editorLineNumber.activeForeground":"#a1a1aa","editor.lineHighlightBackground":"#1a1a1f","editor.lineHighlightBorder":"#1a1a1f00","editor.selectionBackground":"#323240","editor.inactiveSelectionBackground":"#252530","editor.selectionHighlightBackground":"#2a2a35","editorCursor.foreground":"#f59e0b","editorWhitespace.foreground":"#3a3a45","editorIndentGuide.background1":"#2a2a35","editorIndentGuide.activeBackground1":"#3a3a45","editor.findMatchBackground":"#fbbf2440","editor.findMatchHighlightBackground":"#fbbf2420","editorBracketMatch.background":"#3a3a4580","editorBracketMatch.border":"#f59e0b80","editorOverviewRuler.border":"#2a2a35","scrollbar.shadow":"#00000000","scrollbarSlider.background":"#3a3a4540","scrollbarSlider.hoverBackground":"#3a3a4580","scrollbarSlider.activeBackground":"#3a3a45c0","editorWidget.background":"#1a1a1f","editorWidget.border":"#3a3a45","editorSuggestWidget.background":"#1a1a1f","editorSuggestWidget.border":"#3a3a45","editorSuggestWidget.foreground":"#fafafa","editorSuggestWidget.selectedBackground":"#323240","editorSuggestWidget.highlightForeground":"#f59e0b","editorSuggestWidget.focusHighlightForeground":"#fbbf24","editorHoverWidget.background":"#1a1a1f","editorHoverWidget.border":"#3a3a45"}})}async function ga(e){const t=await pa();fa(t),ha(t);const n=t.editor.create(e.container,{value:e.initialValue,language:e.language??"typescript",theme:"quest-warm-dark",readOnly:e.readOnly??!1,automaticLayout:!0,minimap:{enabled:!1},fontSize:13,scrollBeyondLastLine:!1,tabSize:2});return{getValue:()=>n.getValue(),setValue:o=>{n.setValue(o)},onDidChange(o){const i=n.onDidChangeModelContent(()=>{o()});return{dispose:()=>{i.dispose()}}},insertAtCursor(o){const r=n.getSelection()??{startLineNumber:1,startColumn:1,endLineNumber:1,endColumn:1};n.executeEdits("quest-snippet",[{range:r,text:o,forceMoveMarkers:!0}]),n.focus()},setRuntimeMarker(o){const i=n.getModel();if(!i)return;const r=o.message.split(`
`)[0]??o.message;t.editor.setModelMarkers(i,zn,[{severity:t.MarkerSeverity.Error,message:r,startLineNumber:o.line,startColumn:o.column,endLineNumber:o.line,endColumn:o.column+1}]),n.revealLineInCenterIfOutsideViewport(o.line)},clearRuntimeMarker(){const o=n.getModel();o&&t.editor.setModelMarkers(o,zn,[])},dispose:()=>{n.getModel()?.dispose(),n.dispose()}}}const ma=`SimConfig(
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
`};function $(e,t){const n=t.startTick??0,o=t.intervalTicks??30,i=t.destinations;if(i.length===0)throw new Error("arrivals: destinations must be non-empty");return Array.from({length:e},(r,c)=>{const a=i[c%i.length];return{origin:t.origin,destination:a,atTick:n+c*o,...t.weight!==void 0?{weight:t.weight}:{},...t.patienceTicks!==void 0?{patienceTicks:t.patienceTicks}:{}}})}const Ca=`SimConfig(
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
)`,Ta={id:"choose",title:"Choose Wisely",brief:"Asymmetric morning rush. Pick the strategy that handles up-peak best.",section:"strategies",configRon:Ca,unlockedApi:["setStrategy"],seedRiders:[...$(36,{origin:0,destinations:[3,5,7,9,4,6,8,2,5,7,3,9],intervalTicks:20})],maxTicks:6500,baseline:"nearest",passFn:({delivered:e})=>e>=30,starFns:[({delivered:e,metrics:t})=>e>=30&&t.avg_wait_s<26,({delivered:e,metrics:t})=>e>=30&&t.avg_wait_s<24],starterCode:`// Stage 5 — Choose Wisely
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
`,Ra={id:"rank-first",title:"Your First rank()",brief:"Implement dispatch as a function. Score each (car, stop) pair.",section:"strategies",configRon:Ea,unlockedApi:["setStrategyJs"],seedRiders:[...$(12,{origin:0,destinations:[2,4,5,3],intervalTicks:30}),...$(12,{origin:5,destinations:[0,1,2,3],startTick:240,intervalTicks:35})],maxTicks:3600,baseline:"nearest",passFn:({delivered:e})=>e>=20,starFns:[({delivered:e,metrics:t})=>e>=20&&t.avg_wait_s<16,({delivered:e,metrics:t})=>e>=20&&t.avg_wait_s<13],starterCode:Ia,hints:["The context object has `car` and `stop` (ids as bigints), and `carPosition` and `stopPosition` (numbers, in metres).","Returning `null` excludes the pair from assignment. If you exclude the stop where the car stands, a rider who arrives there waits until the car leaves and comes back.","3★ needs an average wait under 13 s. Return a high cost, such as 1000, for the stop where the car stands. The car then picks up riders there when it has no other work."],failHint:({delivered:e})=>`Delivered ${e} of 20. If a car does not leave a stop, give the stop where it stands a high cost. Also make sure that \`rank()\` returns a number or \`null\`: \`undefined\` or a string drops the pair from assignment.`,referenceSolution:`// Canonical stage-6 solution.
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
)`,xa={id:"beat-etd",title:"Beat ETD",brief:"Three cars, mixed traffic. The strongest built-in is your baseline.",section:"strategies",configRon:Ma,unlockedApi:["setStrategyJs"],seedRiders:[...$(36,{origin:0,destinations:[4,6,8,2,5,9,3,7,6,8,4,5],intervalTicks:18}),...$(12,{origin:9,destinations:[0,1,2,3],startTick:360,intervalTicks:30})],maxTicks:7500,baseline:"etd",passFn:({delivered:e})=>e>=40,starFns:[({delivered:e,metrics:t})=>e>=40&&t.avg_wait_s<30,({delivered:e,metrics:t})=>e>=40&&t.avg_wait_s<26],starterCode:`// Stage 7 — Beat ETD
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
`,La={id:"events",title:"Event-Driven",brief:"React to events. Use call age to break ties when distance is equal.",section:"strategies",configRon:Aa,unlockedApi:["setStrategyJs","onEvent","drainEvents"],seedRiders:[...$(18,{origin:0,destinations:[3,5,7,4,6,2],intervalTicks:25}),...$(12,{origin:7,destinations:[0,1,2],startTick:360,intervalTicks:35})],maxTicks:6e3,baseline:"scan",passFn:({delivered:e})=>e>=25,starFns:[({delivered:e,metrics:t})=>e>=25&&t.avg_wait_s<24,({delivered:e,metrics:t})=>e>=25&&t.avg_wait_s<18],starterCode:Pa,hints:["`sim.onEvent(kind, handler)` gives you events such as `rider-spawned`, `hall-button-pressed`, `hall-call-cleared` and `elevator-departed`. Each one has a `kind` and a `tick`.","The rank function runs many times per tick. Store the tick of each call in an outer Map, keep the latest tick in a variable, and subtract the two inside `rank()` to get the age of the call.","3★ requires sub-18s average. Lower the cost of a stop a little for each tick that it waits. A small weight, such as 0.02 per tick, is enough."],failHint:({delivered:e})=>`Delivered ${e} of 25. Create a Map at load time and fill it in an \`onEvent\` handler. \`rank()\` reads it on each call to prefer older pending hall calls.`,referenceSolution:`// Canonical stage-8 solution.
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
`,$a={id:"manual",title:"Take the Wheel",brief:"Switch a car to manual control. Drive it yourself.",section:"events-manual",configRon:Ba,unlockedApi:["setStrategy","setServiceMode","setTargetVelocity","onEvent"],seedRiders:[...$(10,{origin:0,destinations:[3,5,2,4],intervalTicks:70})],maxTicks:3600,baseline:"self-autopilot",passFn:({delivered:e})=>e>=8,starFns:[({delivered:e,metrics:t})=>e>=8&&t.avg_wait_s<28,({delivered:e,metrics:t})=>e>=8&&t.avg_wait_s<22],starterCode:Fa,hints:["Manual mode is a tradeoff: the car goes where you want, but nobody gets on or off until you give it back to the dispatcher.","Setting target velocity to 0 does not stop the car at once. The car slows down at its normal rate, so it can stop between two floors.",'3★ needs an average wait under 22 s. Start with `setStrategy("etd")` (the starter code), then add a short manual drive and return to `"normal"` in a `passing-floor` handler.'],failHint:({delivered:e})=>`Delivered ${e} of 8. A manual car does not serve riders. Call \`sim.setServiceMode(0n, "normal")\` in an \`onEvent\` handler to give the car back to the dispatcher.`,referenceSolution:`// Canonical stage-9 solution.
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
// ticks. cancelDoorHold(carRef) releases the hold early so doors
// close on the next loading-complete tick. The door cycle in this stage is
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
`,Wa={id:"hold-doors",title:"Patient Boarding",brief:"Tight door cycle. Hold the doors so slow riders make it in.",section:"events-manual",configRon:Da,unlockedApi:["setStrategy","onEvent","drainEvents","holdDoor","cancelDoorHold"],seedRiders:[...$(12,{origin:0,destinations:[2,3,4,1,3,2],intervalTicks:60,patienceTicks:1200})],maxTicks:3600,baseline:"none",passFn:({delivered:e,abandoned:t})=>e>=12&&t===0,starFns:[({metrics:e})=>e.avg_wait_s<10.5,({metrics:e})=>e.avg_wait_s<9.8],starterCode:Oa,hints:["`holdDoor(carRef, ticks)` extends the open phase by that many ticks; a fresh call resets the timer, and `cancelDoorHold(carRef)` ends it early. Watch for `door-opened` events and hold briefly there.","Holding too long stalls dispatch. Try a hold of 20 to 60 ticks.","3★ requires an average wait under 9.8 s. Hold only as long as riders need to board: a shorter hold gets the car back to the lobby sooner."],failHint:({delivered:e,abandoned:t})=>{const n=[];return e<12&&n.push(`delivered ${e} of 12`),t>0&&n.push(`${t} abandoned`),`Run short — ${n.join(", ")}. The 30-tick door cycle is tight. Call \`sim.holdDoor(0n, 30)\` on each \`door-opened\` event so slow riders board.`},referenceSolution:`// Canonical stage-10 solution.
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
`,qa={id:"fire-alarm",title:"Fire Alarm",brief:"Halt every car cleanly when an alarm fires. Standard dispatch otherwise.",section:"events-manual",configRon:Ha,unlockedApi:["setStrategy","onEvent","drainEvents","emergencyStop","setServiceMode"],seedRiders:[...$(12,{origin:0,destinations:[2,3,4,5,1],intervalTicks:40}),...$(10,{origin:0,destinations:[3,5,2,4],startTick:600,intervalTicks:50})],maxTicks:4500,scheduledEvents:[{atTick:600,event:{kind:"fire-alarm"}},{atTick:900,event:{kind:"alarm-cleared"}}],baseline:"scan",passFn:({delivered:e,abandoned:t})=>e>=18&&t<=2,starFns:[({abandoned:e,metrics:t})=>e===0&&t.avg_wait_s<16,({abandoned:e,metrics:t})=>e===0&&t.avg_wait_s<8],starterCode:Na,hints:["`emergencyStop(carRef)` brakes a car at once, also between two floors. It throws if the car is not in manual mode.",'In the `fire-alarm` handler, call `setServiceMode(carRef, "manual")` and then `emergencyStop(carRef)` for each car. Dispatch gives no work to a car in manual mode.','3★ requires an average wait under 8 s and zero abandons. Set each car back to `"normal"` in an `alarm-cleared` handler, and try a stronger strategy than `nearest`.'],failHint:({delivered:e,abandoned:t})=>{const n=[];return e<18&&n.push(`delivered ${e} of 18`),t>2&&n.push(`${t} abandoned (max 2)`),`Run short — ${n.join(", ")}. Stop the cars on \`fire-alarm\`, then set each car to \`"normal"\` on \`alarm-cleared\` so that it serves riders again.`},referenceSolution:`// Canonical stage-11 solution.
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
`,Xa={id:"routes",title:"Routes & Reroutes",brief:"Explicit per-rider routes. Read them; understand them.",section:"topology",configRon:Ga,unlockedApi:["setStrategy","shortestRoute","reroute","onEvent","drainEvents"],seedRiders:[...$(20,{origin:0,destinations:[3,5,7,4,6,2],intervalTicks:25}),...$(10,{origin:7,destinations:[0,1,2,3],startTick:360,intervalTicks:40})],maxTicks:5e3,baseline:"scan",passFn:({delivered:e})=>e>=25,starFns:[({delivered:e,metrics:t})=>e>=25&&t.avg_wait_s<22,({delivered:e,metrics:t})=>e>=25&&t.avg_wait_s<16],starterCode:Ua,hints:["`sim.shortestRoute(originStop, destinationStop)` returns the canonical route as an array of stop ids. The first entry is the origin, the last is the destination.",'`sim.reroute(riderRef, newDestStop)` redirects a rider who waits at a stop. Use `sim.onEvent("rider-spawned", handler)` to get `event.rider`, and make it a bigint with `BigInt(event.rider)`.',"3★ requires sub-16s average wait. Compare ETD, RSR and nearest. The route API is here so you understand what's available, not because you need it for the optimization."],failHint:({delivered:e})=>`Delivered ${e} of 25. Default strategies handle this stage — the routes API is here to inspect, not to drive dispatch. \`sim.setStrategy("etd")\` is enough for the pass.`,referenceSolution:`// Canonical stage-12 solution.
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
`,Va={id:"transfers",title:"Transfer Points",brief:"Two lines that share a transfer floor. Keep both halves moving.",section:"topology",configRon:za,unlockedApi:["setStrategy","transferPoints","reachableStopsFrom","shortestRoute"],seedRiders:[...$(8,{origin:0,destinations:[1,2,1,2],intervalTicks:40}),...$(10,{origin:0,destinations:[4,5,6,4,5],startTick:60,intervalTicks:50}),...$(4,{origin:5,destinations:[0,1],startTick:480,intervalTicks:60})],maxTicks:4500,baseline:"scan",passFn:({delivered:e})=>e>=18,starFns:[({delivered:e,metrics:t})=>e>=18&&t.avg_wait_s<14,({delivered:e,metrics:t})=>e>=18&&t.avg_wait_s<8],starterCode:ja,hints:["`sim.transferPoints()` returns the stops that bridge two lines. In this building that is only stop 3, the Transfer floor.","`sim.shortestRoute(0n, 5n)` returns each stop where the rider gets on or off, so you can see the transfer. `sim.reachableStopsFrom(stop)` includes the stops that need a transfer.","3★ needs an average wait under 8 s. Both lines use the strategy that you set. Compare ETD with the others."],failHint:({delivered:e})=>`Delivered ${e} of 18. Two lines share the Transfer floor — keep ETD running on both halves so transfers don't pile up at the bridge.`,referenceSolution:`// Canonical stage-13 solution.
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
`,Qa={id:"build-floor",title:"Build a Floor",brief:"Add a stop mid-run. The new floor must join the line dispatch sees.",section:"topology",configRon:Ya,unlockedApi:["setStrategy","onEvent","lineForElevator","addStop","addStopToLine"],seedRiders:[...$(8,{origin:0,destinations:[2,3,4,1],intervalTicks:75}),...$(5,{origin:0,destinations:[5],startTick:660,intervalTicks:90}),...$(3,{origin:5,destinations:[0,2,0],startTick:720,intervalTicks:150})],addedStops:[5],scheduledEvents:[{atTick:600,event:{kind:"construction-complete",name:"F6",position:20}}],maxTicks:3600,baseline:"none",passFn:({delivered:e})=>e>=12,starFns:[({metrics:e})=>e.avg_wait_s<14,({metrics:e})=>e.avg_wait_s<9],starterCode:Ka,hints:["`sim.addStop(lineRef, name, position)` creates a stop on the supplied line and returns its id. Dispatch serves it from the next tick. `sim.lineForElevator(0n)` gives the line of the car.","`sim.addStopToLine(stopRef, lineRef)` binds an *existing* stop to one more line. You don't need it here, because `addStop` already puts the stop on its line. Note the arg order: stop first, then line.","3★ requires sub-9s average wait. Add the floor as soon as `construction-complete` comes, and compare the strategies."],failHint:({delivered:e})=>`Delivered ${e} of 12. The original floors bring only 8 riders. Call \`sim.addStop(sim.lineForElevator(0n), event.name, event.position)\` in a \`construction-complete\` handler to open the new floor.`,referenceSolution:`// Canonical stage-14 solution.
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
`,ec={id:"sky-lobby",title:"Sky Lobby",brief:"Three cars, two zones, one sky lobby. Put the Floater where the riders are.",section:"topology",configRon:Ja,unlockedApi:["setStrategy","lineForElevator","assignLineToGroup","reassignElevatorToLine"],seedRiders:[...$(10,{origin:0,destinations:[2,3,6,1,7],intervalTicks:70}),...$(18,{origin:4,destinations:[8,6,7,5],intervalTicks:30}),...$(8,{origin:7,destinations:[4,5],startTick:200,intervalTicks:60})],maxTicks:7200,baseline:"etd",passFn:({delivered:e})=>e>=30,starFns:[({delivered:e,metrics:t})=>e>=30&&t.avg_wait_s<17,({delivered:e,metrics:t})=>e>=30&&t.avg_wait_s<10],starterCode:Za,hints:["`sim.assignLineToGroup(lineRef, groupId)` puts a line under a group's dispatcher; `groupId` is a plain integer (not a ref) and the call returns the group that had the line before. This building already has one group for each line, so you can leave the groups as they are.","`sim.reassignElevatorToLine(carRef, lineRef)` moves a car between lines without rebuilding the topology. `sim.lineForElevator(1n)` gives the line of the High car.","3★ requires sub-10s average wait. The Floater is the lever: put it on whichever side has the bigger queue and let the dedicated cars handle their bands."],failHint:({delivered:e})=>`Delivered ${e} of 30. One car serves all the high floors. Move the Floater there with \`sim.reassignElevatorToLine(2n, sim.lineForElevator(1n))\`.`,referenceSolution:`// Canonical stage-15 solution.
// Most riders wait on the high line, so move the Floater there.

sim.reassignElevatorToLine(2n, sim.lineForElevator(1n));
sim.setStrategy("etd");
`},ae=[ba,ya,wa,_a,Ta,Ra,xa,La,$a,Wa,qa,Xa,Va,Qa,ec];function tc(e){return ae.find(t=>t.id===e)}function nc(e){const t=ae.findIndex(n=>n.id===e);if(!(t<0))return ae[t+1]}function L(e,t){const n=document.getElementById(e);if(!n)throw new Error(`${t}: missing #${e}`);return n}function ut(e){for(;e.firstChild;)e.removeChild(e.firstChild)}const at="quest:code:v1:",ii="quest:bestStars:v1:",ri=5e4;function $e(){try{return globalThis.localStorage??null}catch{return null}}function oc(e){const t=$e();if(!t)return null;try{const n=t.getItem(at+e);if(n===null)return null;if(n.length>ri){try{t.removeItem(at+e)}catch{}return null}return n}catch{return null}}function ic(e,t){if(t.length>ri)return;const n=$e();if(n)try{n.setItem(at+e,t)}catch{}}function rc(e){const t=$e();if(t)try{t.removeItem(at+e)}catch{}}function De(e){const t=$e();if(!t)return 0;let n;try{n=t.getItem(ii+e)}catch{return 0}if(n===null)return 0;const o=Number.parseInt(n,10);return!Number.isInteger(o)||o<0||o>3?0:o}function sc(e,t){const n=De(e);if(t<=n)return;const o=$e();if(o)try{o.setItem(ii+e,String(t))}catch{}}const ac={basics:"Basics",strategies:"Strategies","events-manual":"Events & Manual Control",topology:"Topology"},cc=["basics","strategies","events-manual","topology"],si=3;function lc(){return{root:L("quest-grid","quest-grid"),progress:L("quest-grid-progress","quest-grid"),sections:L("quest-grid-sections","quest-grid")}}function Pt(e,t){ut(e.sections);let n=0;const o=ae.length*si;for(const i of cc){const r=ae.filter(l=>l.section===i);if(r.length===0)continue;const c=document.createElement("section");c.dataset.section=i;const a=document.createElement("h2");a.className="text-[10.5px] uppercase tracking-[0.08em] text-content-tertiary font-medium m-0 mb-2",a.textContent=ac[i],c.appendChild(a);const s=document.createElement("div");s.className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2";for(const l of r){const f=De(l.id);n+=f,s.appendChild(dc(l,f,t))}c.appendChild(s),e.sections.appendChild(c)}e.progress.textContent=`${n} / ${o}`}function dc(e,t,n){const o=ae.findIndex(p=>p.id===e.id),i=String(o+1).padStart(2,"0"),r=document.createElement("button");r.type="button",r.dataset.stageId=e.id,r.className="group flex flex-col gap-1 p-3 text-left bg-surface-elevated border border-stroke-subtle rounded-md cursor-pointer transition-colors duration-fast hover:bg-surface-hover hover:border-stroke focus-visible:outline-none focus-visible:border-accent";const c=document.createElement("div");c.className="flex items-baseline justify-between gap-2";const a=document.createElement("span");a.className="text-content-tertiary text-[10.5px] tabular-nums font-medium",a.textContent=i,c.appendChild(a);const s=document.createElement("span");s.className="text-[12px] tracking-[0.18em] tabular-nums leading-none",s.classList.add(t>0?"text-accent":"text-content-disabled"),s.setAttribute("aria-label",t===0?"no stars earned":`${t} of 3 stars earned`),s.textContent="★".repeat(t)+"☆".repeat(si-t),c.appendChild(s),r.appendChild(c);const l=document.createElement("div");l.className="text-content text-[13px] font-semibold tracking-[-0.01em]",l.textContent=e.title,r.appendChild(l);const f=document.createElement("div");return f.className="text-content-tertiary text-[11px] leading-snug overflow-hidden text-ellipsis [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]",f.textContent=e.brief,r.appendChild(f),r.addEventListener("click",()=>{n(e.id)}),r}const pc=75;async function jn(e,t,n,o,i,r){let c=o;for(;c<t.length;){const a=t[c];if(a===void 0||(a.atTick??0)>i)break;try{await e.spawnRider(a.origin,a.destination,a.weight??pc,a.patienceTicks,r)}catch(s){if(!(n.includes(a.origin)||n.includes(a.destination))||s instanceof oi)throw s}c+=1}return c}async function uc(e,t,n,o){for(const{event:i}of t.filter(({atTick:r})=>r<=n))await e.stageEvent({...i,tick:n},o);return t.filter(({atTick:i})=>i>n)}async function fc(e,t,n={}){const o=n.maxTicks??e.maxTicks,i=Math.max(1,Math.floor(n.batchTicks??60)),r=n.timeoutMs===void 0?{}:{timeoutMs:n.timeoutMs},c=await ca({configRon:e.configRon,strategy:"scan"});try{const a=[...e.seedRiders].sort((g,m)=>(g.atTick??0)-(m.atTick??0)),s=e.addedStops??[];let l=await jn(c,a,s,0,0,r),f=e.scheduledEvents??[];await c.loadController(t,{unlockedApi:e.unlockedApi,...r});let p=null,d=0;const u=n.onSnapshot!==void 0;for(;d<o;){const g=o-d,m=Math.min(i,g),h=await c.tick(m,{wantVisuals:u,...r});p=h.metrics,d=h.tick,f=await uc(c,f,d,r),l=await jn(c,a,s,l,d,r);const b=Vn(p,d);if(n.onProgress)try{n.onProgress(b)}catch{}if(n.onSnapshot&&h.snapshot)try{n.onSnapshot(h.snapshot)}catch{}if(e.passFn(b))return Yn(e,b,!0)}if(p===null)throw new Error("runStage: maxTicks must be positive");return Yn(e,Vn(p,d),!1)}finally{c.dispose()}}function Vn(e,t){return{metrics:e,endTick:t,delivered:e.delivered,abandoned:e.abandoned}}function Yn(e,t,n){if(!n)return{passed:!1,stars:0,grade:t};let o=1;return e.starFns[0]?.(t)&&(o=2,e.starFns[1]?.(t)&&(o=3)),{passed:!0,stars:o,grade:t}}function hc(e){const t=`Tick ${e.endTick}`;if(e.delivered===0&&e.abandoned===0)return`${t} · waiting…`;const n=[t,`${e.delivered} delivered`];e.abandoned>0&&n.push(`${e.abandoned} abandoned`);const o=e.metrics.avg_wait_s;return e.delivered>0&&Number.isFinite(o)&&o>0&&n.push(`${o.toFixed(1)}s avg wait`),n.join(" · ")}const ai=[{name:"pushDestination",signature:"pushDestination(carRef, stopRef): void",description:"Append a stop to the back of the car's destination queue."},{name:"hallCalls",signature:"hallCalls(): { stop, direction }[]",description:"Pending hall calls — riders waiting at floors."},{name:"carCalls",signature:"carCalls(carRef): number[]",description:"Stop ids the riders inside the car have pressed."},{name:"drainEvents",signature:"drainEvents(): PlayerEvent[]",description:"Take the events that fired before your code ran, such as the first riders. Use onEvent for later events."},{name:"onEvent",signature:"onEvent(kind, handler): void",description:'Run your handler for each new event of a kind, such as "hall-button-pressed" or "door-opened".'},{name:"setStrategy",signature:"setStrategy(name): boolean",description:"Swap to a built-in dispatch strategy by name (scan / look / nearest / etd / destination / rsr)."},{name:"setStrategyJs",signature:"setStrategyJs(name, rank): boolean",description:"Register your own ranking function as the dispatcher. Return a number per (car, stop) pair; null excludes."},{name:"setServiceMode",signature:"setServiceMode(carRef, mode): void",description:"Switch a car between normal / manual / out-of-service modes."},{name:"setTargetVelocity",signature:"setTargetVelocity(carRef, vMps): void",description:"Drive a manual-mode car directly. Positive is up, negative is down."},{name:"holdDoor",signature:"holdDoor(carRef, ticks): void",description:"Hold the car's doors open for the given number of extra ticks. Calling again before the timer elapses extends the hold; cancelDoorHold clears it."},{name:"cancelDoorHold",signature:"cancelDoorHold(carRef): void",description:"Release a holdDoor; doors close on the next loading-complete tick."},{name:"emergencyStop",signature:"emergencyStop(carRef): void",description:"Brake a manual-mode car at once, also between two floors."},{name:"shortestRoute",signature:"shortestRoute(originStop, destStop): number[]",description:"Canonical route between two stops. First entry is origin, last is destination."},{name:"reroute",signature:"reroute(riderRef, newDestStop): void",description:"Send a rider who waits at a stop to a new destination."},{name:"transferPoints",signature:"transferPoints(): number[]",description:"Stops that bridge two lines — useful when ranking trips that may need a transfer."},{name:"reachableStopsFrom",signature:"reachableStopsFrom(stop): number[]",description:"Every stop that a rider can reach, transfers included."},{name:"lineForElevator",signature:"lineForElevator(carRef): bigint",description:"The line that a car runs on. Pass it to the methods that need a lineRef."},{name:"addStop",signature:"addStop(lineRef, name, position): bigint",description:"Create a new stop on a line. Returns the new stop's id. Dispatch starts routing to it on the next tick."},{name:"addStopToLine",signature:"addStopToLine(stopRef, lineRef): void",description:"Bind an existing stop to one more line. addStop already binds the stop to its line."},{name:"assignLineToGroup",signature:"assignLineToGroup(lineRef, groupId): number",description:"Put a line under a group's dispatcher (groupId is a plain number). Two groups means two independent dispatch passes; the call returns the group that had the line before."},{name:"reassignElevatorToLine",signature:"reassignElevatorToLine(carRef, lineRef): void",description:"Move a car to a different line. Useful for duty-banding when one zone is busier."}];new Map(ai.map(e=>[e.name,e]));function ci(e){const t=new Set(e);return ai.filter(n=>t.has(n.name))}function gc(){return{root:L("quest-api-panel","api-panel")}}function Kn(e,t){ut(e.root);const n=ci(t.unlockedApi);if(n.length===0){const r=document.createElement("p");r.className="text-content-tertiary text-[11px] m-0",r.textContent="No methods unlocked at this stage.",e.root.appendChild(r);return}const o=document.createElement("p");o.className="m-0 text-[10.5px] uppercase tracking-[0.08em] text-content-tertiary font-medium",o.textContent=`Unlocked at this stage (${n.length})`,e.root.appendChild(o);const i=document.createElement("ul");i.className="m-0 mt-1.5 p-0 list-none flex flex-col gap-1 text-[12px] leading-snug max-h-[200px] overflow-y-auto";for(const r of n){const c=document.createElement("li");c.className="px-2 py-1 rounded-sm bg-surface-elevated border border-stroke-subtle/50";const a=document.createElement("code");a.className="block font-mono text-[12px] text-content",a.textContent=r.signature,c.appendChild(a);const s=document.createElement("p");s.className="m-0 mt-0.5 text-[11.5px] text-content-secondary",s.textContent=r.description,c.appendChild(s),i.appendChild(c)}e.root.appendChild(i)}function mc(){return{root:L("quest-hints","hints-drawer"),count:L("quest-hints-count","hints-drawer"),list:L("quest-hints-list","hints-drawer")}}const Qn="quest-hints-more";function Jn(e,t){ut(e.list);for(const o of e.root.querySelectorAll(`.${Qn}`))o.remove();const n=t.hints.length;if(n===0){e.count.textContent="(none for this stage)",e.root.removeAttribute("open");return}if(e.count.textContent=`(${n})`,t.hints.forEach((o,i)=>{const r=document.createElement("li");r.className="text-content-secondary leading-snug marker:text-content-tertiary",r.textContent=o,i>0&&(r.hidden=!0),e.list.appendChild(r)}),n>1){const o=document.createElement("button");o.type="button",o.className=`${Qn} mt-1.5 ml-5 text-[11.5px] tracking-[0.01em] text-content-tertiary hover:text-content underline underline-offset-2 cursor-pointer bg-transparent border-0 p-0`,o.textContent=`Show ${n-1} more`,o.addEventListener("click",()=>{for(const i of e.list.querySelectorAll("li[hidden]"))i.hidden=!1;o.remove()}),e.root.appendChild(o)}e.root.removeAttribute("open")}function bc(e,t){return{activeStage:e,currentView:t,runLoop:{active:!1}}}function vc(e,t){e.activeStage=t}function Lt(e,t){e.currentView=t}function Zn(e){e.runLoop.active=!1}function Te(e,t){return e.currentView==="stage"&&e.activeStage.id===t.id}function yc(){return{root:L("quest-reference","reference-panel"),status:L("quest-reference-status","reference-panel"),code:L("quest-reference-code","reference-panel")}}function Bt(e,t,n={}){const o=t.referenceSolution,i=De(t.id);if(!o||i===0){e.root.hidden=!0,e.root.removeAttribute("open");return}e.root.hidden=!1,e.status.textContent=i===3?"(mastered)":"(unlocked)",e.code.textContent=o,n.collapse!==!1&&e.root.removeAttribute("open")}function Sc(){const e="results-modal";return{root:L("quest-results-modal",e),title:L("quest-results-title",e),stars:L("quest-results-stars",e),detail:L("quest-results-detail",e),close:L("quest-results-close",e),retry:L("quest-results-retry",e),next:L("quest-results-next",e)}}function wc(e,t,n,o,i){t.passed?(e.title.textContent=t.stars===3?"Mastered!":"Passed",e.stars.textContent="★".repeat(t.stars)+"☆".repeat(3-t.stars)):(e.title.textContent="Did not pass",e.stars.textContent=""),e.detail.textContent=kc(t.grade,t.passed,o),e.retry.onclick=()=>{Ft(e),n()},e.close.onclick=()=>{Ft(e)};const r=i;r?(e.next.hidden=!1,e.next.onclick=()=>{Ft(e),r()},e.retry.dataset.demoted="true"):(e.next.hidden=!0,e.next.onclick=null,delete e.retry.dataset.demoted),e.root.classList.add("show"),r?e.next.focus():e.close.focus()}function Ft(e){e.root.classList.remove("show")}function kc(e,t,n){const o=`tick ${e.endTick}`,i=`${e.delivered} delivered, ${e.abandoned} abandoned`;if(t)return`${i} · finished by ${o}.`;if(n)try{const r=n(e);if(r)return`${i}. ${r}`}catch{}return`${i}. The pass condition wasn't met within the run budget.`}const _c={pushDestination:"sim.pushDestination(0n, 2n);",hallCalls:"const calls = sim.hallCalls();",carCalls:"const inside = sim.carCalls(0n);",drainEvents:"const events = sim.drainEvents();",onEvent:`sim.onEvent("hall-button-pressed", (event) => {
  // event.stop, event.tick
});`,setStrategy:'sim.setStrategy("etd");',setStrategyJs:`sim.setStrategyJs("my-rank", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  return distance < 0.1 ? 1000 : distance;
});`,setServiceMode:'sim.setServiceMode(0n, "manual");',setTargetVelocity:"sim.setTargetVelocity(0n, 2.0);",holdDoor:"sim.holdDoor(0n, 60);",cancelDoorHold:"sim.cancelDoorHold(0n);",emergencyStop:"sim.emergencyStop(0n);",shortestRoute:"const route = sim.shortestRoute(0n, 4n);",reroute:"sim.reroute(/* riderRef */, /* newDestStop */ 4n);",transferPoints:"const transfers = sim.transferPoints();",reachableStopsFrom:"const reachable = sim.reachableStopsFrom(0n);",lineForElevator:"const line = sim.lineForElevator(0n);",addStop:'const newStop = sim.addStop(sim.lineForElevator(0n), "F6", 20.0);',addStopToLine:"sim.addStopToLine(/* stopRef */, /* lineRef */);",assignLineToGroup:"sim.assignLineToGroup(/* lineRef */, /* groupId */ 1);",reassignElevatorToLine:"sim.reassignElevatorToLine(0n, /* lineRef */);"};function eo(e){return _c[e]??`sim.${e}();`}function Cc(){return{root:L("quest-snippets","snippet-picker")}}function to(e,t,n){ut(e.root);const o=ci(t.unlockedApi);if(o.length!==0)for(const i of o){const r=document.createElement("button");r.type="button",r.className="inline-flex items-center px-2 py-0.5 rounded-sm bg-surface-elevated border border-stroke-subtle text-content text-[11.5px] font-mono cursor-pointer transition-colors duration-fast hover:bg-surface-hover hover:border-stroke",r.textContent=i.name,r.title=`Insert: ${eo(i.name)}`,r.addEventListener("click",()=>{n.insertAtCursor(eo(i.name))}),e.root.appendChild(r)}}const Tc="#f59e0b",no="Loading editor…",oo="The code editor did not load. Press Run to try again, or reload the page.",Ec=3;function Ic(){const e="quest-pane";return{root:L("quest-pane",e),gridView:L("quest-grid",e),stageView:L("quest-stage-view",e),backBtn:L("quest-back-to-grid",e),title:L("quest-stage-title",e),brief:L("quest-stage-brief",e),stageStars:L("quest-stage-stars",e),editorHost:L("quest-editor",e),runBtn:L("quest-run",e),resetBtn:L("quest-reset",e),result:L("quest-result",e),progress:L("quest-progress",e),shaft:L("quest-shaft",e),shaftIdle:L("quest-shaft-idle",e)}}function $t(e,t){e.title.textContent=t.title,e.brief.textContent=t.brief;const n=De(t.id);n===0?e.stageStars.textContent="":e.stageStars.textContent="★".repeat(n)+"☆".repeat(Ec-n)}function Dt(e,t){e.gridView.classList.toggle("hidden",t!=="grid"),e.gridView.classList.toggle("flex",t==="grid"),e.stageView.classList.toggle("hidden",t!=="stage"),e.stageView.classList.toggle("flex",t==="stage")}async function Rc(e){const t=Ic(),n=y=>{const I=tc(y);if(I)return I;const M=ae[0];if(!M)throw new Error("quest-pane: stage registry is empty");return M},o=bc(n(e.initialStageId),"grid");$t(t,o.activeStage);const i=gc();Kn(i,o.activeStage);const r=mc();Jn(r,o.activeStage);const c=yc();Bt(c,o.activeStage);const a=lc(),s=new ei(t.shaft,Tc);let l=null,f=no;const p=Sc(),d=300;let u=null,g=!1;const m=()=>{g||(u!==null&&clearTimeout(u),u=setTimeout(h,d))},h=()=>{u===null||l===null||(clearTimeout(u),u=null,ic(o.activeStage.id,l.getValue()))},b=y=>{g=!0;try{l?.setValue(y)}finally{g=!1}};window.addEventListener("pagehide",h),document.addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"&&h()});const w=Cc(),k=y=>oc(y.id)??y.starterCode,v=async()=>{t.runBtn.disabled=!0,t.resetBtn.disabled=!0,f=no,t.result.textContent=f;const y=o.activeStage;try{l=await ga({container:t.editorHost,initialValue:k(y),language:"typescript"}),l.onDidChange(()=>{m()}),o.activeStage!==y&&b(k(o.activeStage)),to(w,o.activeStage,l),t.resetBtn.disabled=!1,f=""}catch(I){console.error(I),f=oo,N(e.toastEl,oo)}t.runBtn.disabled=!1,t.result.textContent=f},S=()=>{Zn(o),t.shaftIdle.hidden=!1;const y=t.shaft.getContext("2d");y&&y.clearRect(0,0,t.shaft.width,t.shaft.height)},_=(y,I)=>{h(),vc(o,y),$t(t,y),Kn(i,y),Jn(r,y),Bt(c,y),l!==null&&to(w,y,l),b(k(y)),l?.clearRuntimeMarker(),t.result.textContent=f,t.progress.textContent="",S(),Dt(t,"stage"),Lt(o,"stage"),e.onStageChange?.(y.id)},C=()=>{h(),S(),t.result.textContent="",t.progress.textContent="",Dt(t,"grid"),Lt(o,"grid"),Pt(a,y=>{_(n(y))}),e.onBackToGrid?.()};Pt(a,y=>{_(n(y))});const T=e.landOn??"grid";Dt(t,T),Lt(o,T);const R=async()=>{if(l===null){await v();return}const y=l,I=o.activeStage;t.runBtn.disabled=!0,t.result.textContent="Running…",t.progress.textContent="",y.clearRuntimeMarker();let M=null,x=0;o.runLoop.active=!0;const F=()=>{o.runLoop.active&&(M!==null&&s.draw(M,1),requestAnimationFrame(F))};t.shaftIdle.hidden=!0,requestAnimationFrame(F);try{const A=await fc(I,y.getValue(),{onProgress:B=>{Te(o,I)&&(t.progress.textContent=hc(B))},onSnapshot:B=>{M=B,x+=1}});if(A.passed){const B=De(I.id);A.stars>B&&(sc(I.id,A.stars),Pt(a,X=>{_(n(X),{fromGrid:!0})}),Te(o,I)&&$t(t,o.activeStage)),Te(o,I)&&Bt(c,o.activeStage,{collapse:!1})}if(Te(o,I)){t.result.textContent="",t.progress.textContent="";const B=A.passed?nc(I.id):void 0,X=B?()=>{_(B,{fromGrid:!1})}:void 0;wc(p,A,()=>void R(),I.failHint,X)}}catch(A){if(Te(o,I)){const B=A instanceof Error?A.message:String(A);t.result.textContent=`Error: ${B}`,t.progress.textContent="",A instanceof ni&&A.location!==null&&y.setRuntimeMarker({line:A.location.line,column:A.location.column,message:B})}}finally{if(t.runBtn.disabled=!1,Zn(o),x===0){const A=t.shaft.getContext("2d");A&&A.clearRect(0,0,t.shaft.width,t.shaft.height),t.shaftIdle.hidden=!1}}};t.runBtn.addEventListener("click",()=>{R()}),t.resetBtn.addEventListener("click",()=>{window.confirm(`Reset ${o.activeStage.title} to its starter code?`)&&(rc(o.activeStage.id),b(o.activeStage.starterCode),l?.clearRuntimeMarker(),t.result.textContent="")}),t.backBtn.addEventListener("click",()=>{C()}),await v()}async function Mc(e,t){const n=new URLSearchParams(window.location.search).has("qs");try{await Rc({initialStageId:e.permalink.questStage,landOn:n?"stage":"grid",toastEl:t,onStageChange:o=>{e.permalink.questStage=o,G(e.permalink)},onBackToGrid:()=>{e.permalink.questStage=W.questStage,G(e.permalink)}})}catch(o){console.error(o),N(t,`Quest did not start: ${o.message}`)}}function li(e,t,n,o,i,r,c,a,s){const l=document.createDocumentFragment();for(const f of t){const p=document.createElement("button");p.type="button",p.className="strategy-option",p.setAttribute("role","menuitemradio"),p.setAttribute("aria-checked",f===r?"true":"false"),p.dataset[i]=f;const d=document.createElement("span");d.className="strategy-option-name";const u=document.createElement("span");if(u.className="strategy-option-label",u.textContent=n[f],d.appendChild(u),c&&f===c){const m=document.createElement("span");m.className="strategy-option-sibling",m.textContent=`also in ${a}`,d.appendChild(m)}const g=document.createElement("span");g.className="strategy-option-desc",g.textContent=o[f],p.append(d,g),p.addEventListener("click",()=>{s(f)}),l.appendChild(p)}e.replaceChildren(l)}function ce(e,t){const n=Be[t],o=Lo[t];e.repoName.textContent!==n&&(e.repoName.textContent=n),e.repoTrigger.setAttribute("aria-label",`Change idle-parking strategy (currently ${n})`),e.repoTrigger.title=o}function io(e,t,n,o,i){li(e.repoPopover,er,Be,Lo,"reposition",t,n,o,i)}function Me(e,t,n){const{repositionA:o,repositionB:i,compare:r}=e.permalink;io(t.paneA,o,r?i:null,"B",c=>void so(e,t,"a",c,n)),io(t.paneB,i,r?o:null,"A",c=>void so(e,t,"b",c,n))}function Kt(e,t){e.repoPopover.hidden=!t,e.repoTrigger.setAttribute("aria-expanded",String(t))}function di(e){return!e.paneA.repoPopover.hidden||!e.paneB.repoPopover.hidden}function Qt(e){Kt(e.paneA,!1),Kt(e.paneB,!1)}function ft(e){Zt(e),Qt(e)}function ro(e,t,n,o){n.repoTrigger.addEventListener("click",i=>{i.stopPropagation();const r=n.repoPopover.hidden;ft(t),r&&(Me(e,t,o),Kt(n,!0))})}async function so(e,t,n,o,i){if((n==="a"?e.permalink.repositionA:e.permalink.repositionB)===o){Qt(t);return}n==="a"?(e.permalink={...e.permalink,repositionA:o},ce(t.paneA,o)):(e.permalink={...e.permalink,repositionB:o},ce(t.paneB,o)),G(e.permalink),Me(e,t,i),Qt(t),await i(),N(t.toast,`${n==="a"?"A":"B"} park: ${Be[o]}`)}function xc(e){document.addEventListener("click",t=>{if(!pi(e)&&!di(e))return;const n=t.target;if(n instanceof Node){for(const o of[e.paneA,e.paneB])if(o.popover.contains(n)||o.trigger.contains(n)||o.repoPopover.contains(n)||o.repoTrigger.contains(n))return;ft(e)}})}function le(e,t){const n=ye[t],o=Po[t];e.name.textContent!==n&&(e.name.textContent=n),e.desc.textContent!==o&&(e.desc.textContent=o),e.trigger.setAttribute("aria-label",`Change dispatch strategy (currently ${n})`),e.trigger.title=o}function ao(e,t,n,o,i){li(e.popover,Zi,ye,Po,"strategy",t,n,o,i)}function xe(e,t,n){const{strategyA:o,strategyB:i,compare:r}=e.permalink;ao(t.paneA,o,r?i:null,"B",c=>void lo(e,t,"a",c,n)),ao(t.paneB,i,r?o:null,"A",c=>void lo(e,t,"b",c,n))}function Jt(e,t){e.popover.hidden=!t,e.trigger.setAttribute("aria-expanded",String(t))}function pi(e){return!e.paneA.popover.hidden||!e.paneB.popover.hidden}function Zt(e){Jt(e.paneA,!1),Jt(e.paneB,!1)}function co(e,t,n,o){n.trigger.addEventListener("click",i=>{i.stopPropagation();const r=n.popover.hidden;ft(t),r&&(xe(e,t,o),Jt(n,!0))})}async function lo(e,t,n,o,i){if((n==="a"?e.permalink.strategyA:e.permalink.strategyB)===o){Zt(t);return}n==="a"?(e.permalink={...e.permalink,strategyA:o},le(t.paneA,o)):(e.permalink={...e.permalink,strategyB:o},le(t.paneB,o)),G(e.permalink),xe(e,t,i),Zt(t),await i(),N(t.toast,`${n==="a"?"A":"B"}: ${ye[o]}`)}function po(e,t){switch(e){case"cars":case"weightCapacity":return String(Math.round(t));case"maxSpeed":case"doorCycleSec":return t.toFixed(1)}}function Ac(e){switch(e){case"cars":return"Cars";case"maxSpeed":return"Max speed";case"weightCapacity":return"Capacity";case"doorCycleSec":return"Door cycle"}}function ht(e,t,n){let o=!1;for(const i of Se){const r=n.tweakRows[i],c=e.tweakRanges[i],a=re(e,i,t),s=nn(e,i),l=on(e,i,a);l&&(o=!0),r.value.textContent=po(i,a),r.defaultV.textContent=po(i,s),r.dec.disabled=a<=c.min+1e-9,r.inc.disabled=a>=c.max-1e-9,r.root.dataset.overridden=String(l),r.reset.hidden=!l;const f=Math.max(c.max-c.min,1e-9),p=Math.max(0,Math.min(1,(a-c.min)/f)),d=Math.max(0,Math.min(1,(s-c.min)/f));r.trackFill&&(r.trackFill.style.width=`${(p*100).toFixed(1)}%`),r.trackThumb&&(r.trackThumb.style.left=`${(p*100).toFixed(1)}%`),r.trackDefault&&(r.trackDefault.style.left=`${(d*100).toFixed(1)}%`)}n.tweakResetAllBtn.hidden=!o}function ui(e,t){e.tweakBtn.setAttribute("aria-expanded",t?"true":"false"),e.tweakPanel.hidden=!t}function dn(e,t,n,o){const i=rn(n,e.permalink.overrides),r={maxSpeed:i.maxSpeed,weightCapacityKg:i.weightCapacity,doorOpenTicks:i.doorOpenTicks,doorTransitionTicks:i.doorTransitionTicks},c=[e.paneA,e.paneB].filter(s=>s!==null),a=c.every(s=>s.sim.applyPhysicsLive(r));if(a)for(const s of c)s.renderer?.setPhysics(i.maxSpeed,i.acceleration,i.deceleration,i.weightCapacity);ht(n,e.permalink.overrides,t),a||o()}function Pc(e,t,n){return Math.min(n,Math.max(t,e))}function Lc(e,t,n){const o=Math.round((e-t)/n);return t+o*n}function je(e,t,n,o,i){const r=q(e.permalink.scenario),c=r.tweakRanges[n],a=re(r,n,e.permalink.overrides),s=Pc(a+o*c.step,c.min,c.max),l=Lc(s,c.min,c.step);$c(e,t,n,l,i)}function Bc(e,t,n,o){const i=q(e.permalink.scenario),r={...e.permalink.overrides};Reflect.deleteProperty(r,n),e.permalink={...e.permalink,overrides:r},G(e.permalink),n==="cars"?(o(),N(t.toast,"Cars reset")):(dn(e,t,i,o),N(t.toast,`${Ac(n)} reset`))}async function Fc(e,t,n){const o=q(e.permalink.scenario),i=on(o,"cars",re(o,"cars",e.permalink.overrides));e.permalink={...e.permalink,overrides:{}},G(e.permalink),i?await n():dn(e,t,o,n),N(t.toast,"Parameters reset")}function $c(e,t,n,o,i){const r=q(e.permalink.scenario),c={...e.permalink.overrides,[n]:o};e.permalink={...e.permalink,overrides:Co(r,c)},G(e.permalink),n==="cars"?i():dn(e,t,r,i)}function Dc(e){return e&&e.__esModule&&Object.prototype.hasOwnProperty.call(e,"default")?e.default:e}function Oc(e){if(Object.prototype.hasOwnProperty.call(e,"__esModule"))return e;var t=e.default;if(typeof t=="function"){var n=function o(){return this instanceof o?Reflect.construct(t,arguments,this.constructor):t.apply(this,arguments)};n.prototype=t.prototype}else n={};return Object.defineProperty(n,"__esModule",{value:!0}),Object.keys(e).forEach(function(o){var i=Object.getOwnPropertyDescriptor(e,o);Object.defineProperty(n,o,i.get?i:{enumerable:!0,get:function(){return e[o]}})}),n}var Ke={exports:{}},Wc=Ke.exports,uo;function Hc(){return uo||(uo=1,(function(e){(function(t,n,o){function i(s){var l=this,f=a();l.next=function(){var p=2091639*l.s0+l.c*23283064365386963e-26;return l.s0=l.s1,l.s1=l.s2,l.s2=p-(l.c=p|0)},l.c=1,l.s0=f(" "),l.s1=f(" "),l.s2=f(" "),l.s0-=f(s),l.s0<0&&(l.s0+=1),l.s1-=f(s),l.s1<0&&(l.s1+=1),l.s2-=f(s),l.s2<0&&(l.s2+=1),f=null}function r(s,l){return l.c=s.c,l.s0=s.s0,l.s1=s.s1,l.s2=s.s2,l}function c(s,l){var f=new i(s),p=l&&l.state,d=f.next;return d.int32=function(){return f.next()*4294967296|0},d.double=function(){return d()+(d()*2097152|0)*11102230246251565e-32},d.quick=d,p&&(typeof p=="object"&&r(p,f),d.state=function(){return r(f,{})}),d}function a(){var s=4022871197,l=function(f){f=String(f);for(var p=0;p<f.length;p++){s+=f.charCodeAt(p);var d=.02519603282416938*s;s=d>>>0,d-=s,d*=s,s=d>>>0,d-=s,s+=d*4294967296}return(s>>>0)*23283064365386963e-26};return l}n&&n.exports?n.exports=c:this.alea=c})(Wc,e)})(Ke)),Ke.exports}var Qe={exports:{}},Nc=Qe.exports,fo;function qc(){return fo||(fo=1,(function(e){(function(t,n,o){function i(a){var s=this,l="";s.x=0,s.y=0,s.z=0,s.w=0,s.next=function(){var p=s.x^s.x<<11;return s.x=s.y,s.y=s.z,s.z=s.w,s.w^=s.w>>>19^p^p>>>8},a===(a|0)?s.x=a:l+=a;for(var f=0;f<l.length+64;f++)s.x^=l.charCodeAt(f)|0,s.next()}function r(a,s){return s.x=a.x,s.y=a.y,s.z=a.z,s.w=a.w,s}function c(a,s){var l=new i(a),f=s&&s.state,p=function(){return(l.next()>>>0)/4294967296};return p.double=function(){do var d=l.next()>>>11,u=(l.next()>>>0)/4294967296,g=(d+u)/(1<<21);while(g===0);return g},p.int32=l.next,p.quick=p,f&&(typeof f=="object"&&r(f,l),p.state=function(){return r(l,{})}),p}n&&n.exports?n.exports=c:this.xor128=c})(Nc,e)})(Qe)),Qe.exports}var Je={exports:{}},Gc=Je.exports,ho;function Uc(){return ho||(ho=1,(function(e){(function(t,n,o){function i(a){var s=this,l="";s.next=function(){var p=s.x^s.x>>>2;return s.x=s.y,s.y=s.z,s.z=s.w,s.w=s.v,(s.d=s.d+362437|0)+(s.v=s.v^s.v<<4^(p^p<<1))|0},s.x=0,s.y=0,s.z=0,s.w=0,s.v=0,a===(a|0)?s.x=a:l+=a;for(var f=0;f<l.length+64;f++)s.x^=l.charCodeAt(f)|0,f==l.length&&(s.d=s.x<<10^s.x>>>4),s.next()}function r(a,s){return s.x=a.x,s.y=a.y,s.z=a.z,s.w=a.w,s.v=a.v,s.d=a.d,s}function c(a,s){var l=new i(a),f=s&&s.state,p=function(){return(l.next()>>>0)/4294967296};return p.double=function(){do var d=l.next()>>>11,u=(l.next()>>>0)/4294967296,g=(d+u)/(1<<21);while(g===0);return g},p.int32=l.next,p.quick=p,f&&(typeof f=="object"&&r(f,l),p.state=function(){return r(l,{})}),p}n&&n.exports?n.exports=c:this.xorwow=c})(Gc,e)})(Je)),Je.exports}var Ze={exports:{}},Xc=Ze.exports,go;function zc(){return go||(go=1,(function(e){(function(t,n,o){function i(a){var s=this;s.next=function(){var f=s.x,p=s.i,d,u;return d=f[p],d^=d>>>7,u=d^d<<24,d=f[p+1&7],u^=d^d>>>10,d=f[p+3&7],u^=d^d>>>3,d=f[p+4&7],u^=d^d<<7,d=f[p+7&7],d=d^d<<13,u^=d^d<<9,f[p]=u,s.i=p+1&7,u};function l(f,p){var d,u=[];if(p===(p|0))u[0]=p;else for(p=""+p,d=0;d<p.length;++d)u[d&7]=u[d&7]<<15^p.charCodeAt(d)+u[d+1&7]<<13;for(;u.length<8;)u.push(0);for(d=0;d<8&&u[d]===0;++d);for(d==8?u[7]=-1:u[d],f.x=u,f.i=0,d=256;d>0;--d)f.next()}l(s,a)}function r(a,s){return s.x=a.x.slice(),s.i=a.i,s}function c(a,s){a==null&&(a=+new Date);var l=new i(a),f=s&&s.state,p=function(){return(l.next()>>>0)/4294967296};return p.double=function(){do var d=l.next()>>>11,u=(l.next()>>>0)/4294967296,g=(d+u)/(1<<21);while(g===0);return g},p.int32=l.next,p.quick=p,f&&(f.x&&r(f,l),p.state=function(){return r(l,{})}),p}n&&n.exports?n.exports=c:this.xorshift7=c})(Xc,e)})(Ze)),Ze.exports}var et={exports:{}},jc=et.exports,mo;function Vc(){return mo||(mo=1,(function(e){(function(t,n,o){function i(a){var s=this;s.next=function(){var f=s.w,p=s.X,d=s.i,u,g;return s.w=f=f+1640531527|0,g=p[d+34&127],u=p[d=d+1&127],g^=g<<13,u^=u<<17,g^=g>>>15,u^=u>>>12,g=p[d]=g^u,s.i=d,g+(f^f>>>16)|0};function l(f,p){var d,u,g,m,h,b=[],w=128;for(p===(p|0)?(u=p,p=null):(p=p+"\0",u=0,w=Math.max(w,p.length)),g=0,m=-32;m<w;++m)p&&(u^=p.charCodeAt((m+32)%p.length)),m===0&&(h=u),u^=u<<10,u^=u>>>15,u^=u<<4,u^=u>>>13,m>=0&&(h=h+1640531527|0,d=b[m&127]^=u+h,g=d==0?g+1:0);for(g>=128&&(b[(p&&p.length||0)&127]=-1),g=127,m=512;m>0;--m)u=b[g+34&127],d=b[g=g+1&127],u^=u<<13,d^=d<<17,u^=u>>>15,d^=d>>>12,b[g]=u^d;f.w=h,f.X=b,f.i=g}l(s,a)}function r(a,s){return s.i=a.i,s.w=a.w,s.X=a.X.slice(),s}function c(a,s){a==null&&(a=+new Date);var l=new i(a),f=s&&s.state,p=function(){return(l.next()>>>0)/4294967296};return p.double=function(){do var d=l.next()>>>11,u=(l.next()>>>0)/4294967296,g=(d+u)/(1<<21);while(g===0);return g},p.int32=l.next,p.quick=p,f&&(f.X&&r(f,l),p.state=function(){return r(l,{})}),p}n&&n.exports?n.exports=c:this.xor4096=c})(jc,e)})(et)),et.exports}var tt={exports:{}},Yc=tt.exports,bo;function Kc(){return bo||(bo=1,(function(e){(function(t,n,o){function i(a){var s=this,l="";s.next=function(){var p=s.b,d=s.c,u=s.d,g=s.a;return p=p<<25^p>>>7^d,d=d-u|0,u=u<<24^u>>>8^g,g=g-p|0,s.b=p=p<<20^p>>>12^d,s.c=d=d-u|0,s.d=u<<16^d>>>16^g,s.a=g-p|0},s.a=0,s.b=0,s.c=-1640531527,s.d=1367130551,a===Math.floor(a)?(s.a=a/4294967296|0,s.b=a|0):l+=a;for(var f=0;f<l.length+20;f++)s.b^=l.charCodeAt(f)|0,s.next()}function r(a,s){return s.a=a.a,s.b=a.b,s.c=a.c,s.d=a.d,s}function c(a,s){var l=new i(a),f=s&&s.state,p=function(){return(l.next()>>>0)/4294967296};return p.double=function(){do var d=l.next()>>>11,u=(l.next()>>>0)/4294967296,g=(d+u)/(1<<21);while(g===0);return g},p.int32=l.next,p.quick=p,f&&(typeof f=="object"&&r(f,l),p.state=function(){return r(l,{})}),p}n&&n.exports?n.exports=c:this.tychei=c})(Yc,e)})(tt)),tt.exports}var nt={exports:{}};const Qc={},Jc=Object.freeze(Object.defineProperty({__proto__:null,default:Qc},Symbol.toStringTag,{value:"Module"})),Zc=Oc(Jc);var el=nt.exports,vo;function tl(){return vo||(vo=1,(function(e){(function(t,n,o){var i=256,r=6,c=52,a="random",s=o.pow(i,r),l=o.pow(2,c),f=l*2,p=i-1,d;function u(v,S,_){var C=[];S=S==!0?{entropy:!0}:S||{};var T=b(h(S.entropy?[v,k(n)]:v??w(),3),C),R=new g(C),y=function(){for(var I=R.g(r),M=s,x=0;I<l;)I=(I+x)*i,M*=i,x=R.g(1);for(;I>=f;)I/=2,M/=2,x>>>=1;return(I+x)/M};return y.int32=function(){return R.g(4)|0},y.quick=function(){return R.g(4)/4294967296},y.double=y,b(k(R.S),n),(S.pass||_||function(I,M,x,F){return F&&(F.S&&m(F,R),I.state=function(){return m(R,{})}),x?(o[a]=I,M):I})(y,T,"global"in S?S.global:this==o,S.state)}function g(v){var S,_=v.length,C=this,T=0,R=C.i=C.j=0,y=C.S=[];for(_||(v=[_++]);T<i;)y[T]=T++;for(T=0;T<i;T++)y[T]=y[R=p&R+v[T%_]+(S=y[T])],y[R]=S;(C.g=function(I){for(var M,x=0,F=C.i,A=C.j,B=C.S;I--;)M=B[F=p&F+1],x=x*i+B[p&(B[F]=B[A=p&A+M])+(B[A]=M)];return C.i=F,C.j=A,x})(i)}function m(v,S){return S.i=v.i,S.j=v.j,S.S=v.S.slice(),S}function h(v,S){var _=[],C=typeof v,T;if(S&&C=="object")for(T in v)try{_.push(h(v[T],S-1))}catch{}return _.length?_:C=="string"?v:v+"\0"}function b(v,S){for(var _=v+"",C,T=0;T<_.length;)S[p&T]=p&(C^=S[p&T]*19)+_.charCodeAt(T++);return k(S)}function w(){try{var v;return d&&(v=d.randomBytes)?v=v(i):(v=new Uint8Array(i),(t.crypto||t.msCrypto).getRandomValues(v)),k(v)}catch{var S=t.navigator,_=S&&S.plugins;return[+new Date,t,_,t.screen,k(n)]}}function k(v){return String.fromCharCode.apply(0,v)}if(b(o.random(),n),e.exports){e.exports=u;try{d=Zc}catch{}}else o["seed"+a]=u})(typeof self<"u"?self:el,[],Math)})(nt)),nt.exports}var Ot,yo;function nl(){if(yo)return Ot;yo=1;var e=Hc(),t=qc(),n=Uc(),o=zc(),i=Vc(),r=Kc(),c=tl();return c.alea=e,c.xor128=t,c.xorwow=n,c.xorshift7=o,c.xor4096=i,c.tychei=r,Ot=c,Ot}var ol=nl();const il=Dc(ol),ct=["ability","able","aboard","about","above","accept","accident","according","account","accurate","acres","across","act","action","active","activity","actual","actually","add","addition","additional","adjective","adult","adventure","advice","affect","afraid","after","afternoon","again","against","age","ago","agree","ahead","aid","air","airplane","alike","alive","all","allow","almost","alone","along","aloud","alphabet","already","also","although","am","among","amount","ancient","angle","angry","animal","announced","another","answer","ants","any","anybody","anyone","anything","anyway","anywhere","apart","apartment","appearance","apple","applied","appropriate","are","area","arm","army","around","arrange","arrangement","arrive","arrow","art","article","as","aside","ask","asleep","at","ate","atmosphere","atom","atomic","attached","attack","attempt","attention","audience","author","automobile","available","average","avoid","aware","away","baby","back","bad","badly","bag","balance","ball","balloon","band","bank","bar","bare","bark","barn","base","baseball","basic","basis","basket","bat","battle","be","bean","bear","beat","beautiful","beauty","became","because","become","becoming","bee","been","before","began","beginning","begun","behavior","behind","being","believed","bell","belong","below","belt","bend","beneath","bent","beside","best","bet","better","between","beyond","bicycle","bigger","biggest","bill","birds","birth","birthday","bit","bite","black","blank","blanket","blew","blind","block","blood","blow","blue","board","boat","body","bone","book","border","born","both","bottle","bottom","bound","bow","bowl","box","boy","brain","branch","brass","brave","bread","break","breakfast","breath","breathe","breathing","breeze","brick","bridge","brief","bright","bring","broad","broke","broken","brother","brought","brown","brush","buffalo","build","building","built","buried","burn","burst","bus","bush","business","busy","but","butter","buy","by","cabin","cage","cake","call","calm","came","camera","camp","can","canal","cannot","cap","capital","captain","captured","car","carbon","card","care","careful","carefully","carried","carry","case","cast","castle","cat","catch","cattle","caught","cause","cave","cell","cent","center","central","century","certain","certainly","chain","chair","chamber","chance","change","changing","chapter","character","characteristic","charge","chart","check","cheese","chemical","chest","chicken","chief","child","children","choice","choose","chose","chosen","church","circle","circus","citizen","city","class","classroom","claws","clay","clean","clear","clearly","climate","climb","clock","close","closely","closer","cloth","clothes","clothing","cloud","club","coach","coal","coast","coat","coffee","cold","collect","college","colony","color","column","combination","combine","come","comfortable","coming","command","common","community","company","compare","compass","complete","completely","complex","composed","composition","compound","concerned","condition","congress","connected","consider","consist","consonant","constantly","construction","contain","continent","continued","contrast","control","conversation","cook","cookies","cool","copper","copy","corn","corner","correct","correctly","cost","cotton","could","count","country","couple","courage","course","court","cover","cow","cowboy","crack","cream","create","creature","crew","crop","cross","crowd","cry","cup","curious","current","curve","customs","cut","cutting","daily","damage","dance","danger","dangerous","dark","darkness","date","daughter","dawn","day","dead","deal","dear","death","decide","declared","deep","deeply","deer","definition","degree","depend","depth","describe","desert","design","desk","detail","determine","develop","development","diagram","diameter","did","die","differ","difference","different","difficult","difficulty","dig","dinner","direct","direction","directly","dirt","dirty","disappear","discover","discovery","discuss","discussion","disease","dish","distance","distant","divide","division","do","doctor","does","dog","doing","doll","dollar","done","donkey","door","dot","double","doubt","down","dozen","draw","drawn","dream","dress","drew","dried","drink","drive","driven","driver","driving","drop","dropped","drove","dry","duck","due","dug","dull","during","dust","duty","each","eager","ear","earlier","early","earn","earth","easier","easily","east","easy","eat","eaten","edge","education","effect","effort","egg","eight","either","electric","electricity","element","elephant","eleven","else","empty","end","enemy","energy","engine","engineer","enjoy","enough","enter","entire","entirely","environment","equal","equally","equator","equipment","escape","especially","essential","establish","even","evening","event","eventually","ever","every","everybody","everyone","everything","everywhere","evidence","exact","exactly","examine","example","excellent","except","exchange","excited","excitement","exciting","exclaimed","exercise","exist","expect","experience","experiment","explain","explanation","explore","express","expression","extra","eye","face","facing","fact","factor","factory","failed","fair","fairly","fall","fallen","familiar","family","famous","far","farm","farmer","farther","fast","fastened","faster","fat","father","favorite","fear","feathers","feature","fed","feed","feel","feet","fell","fellow","felt","fence","few","fewer","field","fierce","fifteen","fifth","fifty","fight","fighting","figure","fill","film","final","finally","find","fine","finest","finger","finish","fire","fireplace","firm","first","fish","five","fix","flag","flame","flat","flew","flies","flight","floating","floor","flow","flower","fly","fog","folks","follow","food","foot","football","for","force","foreign","forest","forget","forgot","forgotten","form","former","fort","forth","forty","forward","fought","found","four","fourth","fox","frame","free","freedom","frequently","fresh","friend","friendly","frighten","frog","from","front","frozen","fruit","fuel","full","fully","fun","function","funny","fur","furniture","further","future","gain","game","garage","garden","gas","gasoline","gate","gather","gave","general","generally","gentle","gently","get","getting","giant","gift","girl","give","given","giving","glad","glass","globe","go","goes","gold","golden","gone","good","goose","got","government","grabbed","grade","gradually","grain","grandfather","grandmother","graph","grass","gravity","gray","great","greater","greatest","greatly","green","grew","ground","group","grow","grown","growth","guard","guess","guide","gulf","gun","habit","had","hair","half","halfway","hall","hand","handle","handsome","hang","happen","happened","happily","happy","harbor","hard","harder","hardly","has","hat","have","having","hay","he","headed","heading","health","heard","hearing","heart","heat","heavy","height","held","hello","help","helpful","her","herd","here","herself","hidden","hide","high","higher","highest","highway","hill","him","himself","his","history","hit","hold","hole","hollow","home","honor","hope","horn","horse","hospital","hot","hour","house","how","however","huge","human","hundred","hung","hungry","hunt","hunter","hurried","hurry","hurt","husband","ice","idea","identity","if","ill","image","imagine","immediately","importance","important","impossible","improve","in","inch","include","including","income","increase","indeed","independent","indicate","individual","industrial","industry","influence","information","inside","instance","instant","instead","instrument","interest","interior","into","introduced","invented","involved","iron","is","island","it","its","itself","jack","jar","jet","job","join","joined","journey","joy","judge","jump","jungle","just","keep","kept","key","kids","kill","kind","kitchen","knew","knife","know","knowledge","known","label","labor","lack","lady","laid","lake","lamp","land","language","large","larger","largest","last","late","later","laugh","law","lay","layers","lead","leader","leaf","learn","least","leather","leave","leaving","led","left","leg","length","lesson","let","letter","level","library","lie","life","lift","light","like","likely","limited","line","lion","lips","liquid","list","listen","little","live","living","load","local","locate","location","log","lonely","long","longer","look","loose","lose","loss","lost","lot","loud","love","lovely","low","lower","luck","lucky","lunch","lungs","lying","machine","machinery","mad","made","magic","magnet","mail","main","mainly","major","make","making","man","managed","manner","manufacturing","many","map","mark","market","married","mass","massage","master","material","mathematics","matter","may","maybe","me","meal","mean","means","meant","measure","meat","medicine","meet","melted","member","memory","men","mental","merely","met","metal","method","mice","middle","might","mighty","mile","military","milk","mill","mind","mine","minerals","minute","mirror","missing","mission","mistake","mix","mixture","model","modern","molecular","moment","money","monkey","month","mood","moon","more","morning","most","mostly","mother","motion","motor","mountain","mouse","mouth","move","movement","movie","moving","mud","muscle","music","musical","must","my","myself","mysterious","nails","name","nation","national","native","natural","naturally","nature","near","nearby","nearer","nearest","nearly","necessary","neck","needed","needle","needs","negative","neighbor","neighborhood","nervous","nest","never","new","news","newspaper","next","nice","night","nine","no","nobody","nodded","noise","none","noon","nor","north","nose","not","note","noted","nothing","notice","noun","now","number","numeral","nuts","object","observe","obtain","occasionally","occur","ocean","of","off","offer","office","officer","official","oil","old","older","oldest","on","once","one","only","onto","open","operation","opinion","opportunity","opposite","or","orange","orbit","order","ordinary","organization","organized","origin","original","other","ought","our","ourselves","out","outer","outline","outside","over","own","owner","oxygen","pack","package","page","paid","pain","paint","pair","palace","pale","pan","paper","paragraph","parallel","parent","park","part","particles","particular","particularly","partly","parts","party","pass","passage","past","path","pattern","pay","peace","pen","pencil","people","per","percent","perfect","perfectly","perhaps","period","person","personal","pet","phrase","physical","piano","pick","picture","pictured","pie","piece","pig","pile","pilot","pine","pink","pipe","pitch","place","plain","plan","plane","planet","planned","planning","plant","plastic","plate","plates","play","pleasant","please","pleasure","plenty","plural","plus","pocket","poem","poet","poetry","point","pole","police","policeman","political","pond","pony","pool","poor","popular","population","porch","port","position","positive","possible","possibly","post","pot","potatoes","pound","pour","powder","power","powerful","practical","practice","prepare","present","president","press","pressure","pretty","prevent","previous","price","pride","primitive","principal","principle","printed","private","prize","probably","problem","process","produce","product","production","program","progress","promised","proper","properly","property","protection","proud","prove","provide","public","pull","pupil","pure","purple","purpose","push","put","putting","quarter","queen","question","quick","quickly","quiet","quietly","quite","rabbit","race","radio","railroad","rain","raise","ran","ranch","range","rapidly","rate","rather","raw","rays","reach","read","reader","ready","real","realize","rear","reason","recall","receive","recent","recently","recognize","record","red","refer","refused","region","regular","related","relationship","religious","remain","remarkable","remember","remove","repeat","replace","replied","report","represent","require","research","respect","rest","result","return","review","rhyme","rhythm","rice","rich","ride","riding","right","ring","rise","rising","river","road","roar","rock","rocket","rocky","rod","roll","roof","room","root","rope","rose","rough","round","route","row","rubbed","rubber","rule","ruler","run","running","rush","sad","saddle","safe","safety","said","sail","sale","salmon","salt","same","sand","sang","sat","satellites","satisfied","save","saved","saw","say","scale","scared","scene","school","science","scientific","scientist","score","screen","sea","search","season","seat","second","secret","section","see","seed","seeing","seems","seen","seldom","select","selection","sell","send","sense","sent","sentence","separate","series","serious","serve","service","sets","setting","settle","settlers","seven","several","shade","shadow","shake","shaking","shall","shallow","shape","share","sharp","she","sheep","sheet","shelf","shells","shelter","shine","shinning","ship","shirt","shoe","shoot","shop","shore","short","shorter","shot","should","shoulder","shout","show","shown","shut","sick","sides","sight","sign","signal","silence","silent","silk","silly","silver","similar","simple","simplest","simply","since","sing","single","sink","sister","sit","sitting","situation","six","size","skill","skin","sky","slabs","slave","sleep","slept","slide","slight","slightly","slip","slipped","slope","slow","slowly","small","smaller","smallest","smell","smile","smoke","smooth","snake","snow","so","soap","social","society","soft","softly","soil","solar","sold","soldier","solid","solution","solve","some","somebody","somehow","someone","something","sometime","somewhere","son","song","soon","sort","sound","source","south","southern","space","speak","special","species","specific","speech","speed","spell","spend","spent","spider","spin","spirit","spite","split","spoken","sport","spread","spring","square","stage","stairs","stand","standard","star","stared","start","state","statement","station","stay","steady","steam","steel","steep","stems","step","stepped","stick","stiff","still","stock","stomach","stone","stood","stop","stopped","store","storm","story","stove","straight","strange","stranger","straw","stream","street","strength","stretch","strike","string","strip","strong","stronger","struck","structure","struggle","stuck","student","studied","studying","subject","substance","success","successful","such","sudden","suddenly","sugar","suggest","suit","sum","summer","sun","sunlight","supper","supply","support","suppose","sure","surface","surprise","surrounded","swam","sweet","swept","swim","swimming","swing","swung","syllable","symbol","system","table","tail","take","taken","tales","talk","tall","tank","tape","task","taste","taught","tax","tea","teach","teacher","team","tears","teeth","telephone","television","tell","temperature","ten","tent","term","terrible","test","than","thank","that","thee","them","themselves","then","theory","there","therefore","these","they","thick","thin","thing","think","third","thirty","this","those","thou","though","thought","thousand","thread","three","threw","throat","through","throughout","throw","thrown","thumb","thus","thy","tide","tie","tight","tightly","till","time","tin","tiny","tip","tired","title","to","tobacco","today","together","told","tomorrow","tone","tongue","tonight","too","took","tool","top","topic","torn","total","touch","toward","tower","town","toy","trace","track","trade","traffic","trail","train","transportation","trap","travel","treated","tree","triangle","tribe","trick","tried","trip","troops","tropical","trouble","truck","trunk","truth","try","tube","tune","turn","twelve","twenty","twice","two","type","typical","uncle","under","underline","understanding","unhappy","union","unit","universe","unknown","unless","until","unusual","up","upon","upper","upward","us","use","useful","using","usual","usually","valley","valuable","value","vapor","variety","various","vast","vegetable","verb","vertical","very","vessels","victory","view","village","visit","visitor","voice","volume","vote","vowel","voyage","wagon","wait","walk","wall","want","war","warm","warn","was","wash","waste","watch","water","wave","way","we","weak","wealth","wear","weather","week","weigh","weight","welcome","well","went","were","west","western","wet","whale","what","whatever","wheat","wheel","when","whenever","where","wherever","whether","which","while","whispered","whistle","white","who","whole","whom","whose","why","wide","widely","wife","wild","will","willing","win","wind","window","wing","winter","wire","wise","wish","with","within","without","wolf","women","won","wonder","wonderful","wood","wooden","wool","word","wore","work","worker","world","worried","worry","worse","worth","would","wrapped","write","writer","writing","written","wrong","wrote","yard","year","yellow","yes","yesterday","yet","you","young","younger","your","yourself","youth","zero","zebra","zipper","zoo","zulu"],Wt=ct.reduce((e,t)=>t.length<e.length?t:e).length,Ht=ct.reduce((e,t)=>t.length>e.length?t:e).length;function rl(e){const t=e?.seed?new il(e.seed):null,{minLength:n,maxLength:o,...i}=e||{};function r(){let u=typeof n!="number"?Wt:a(n);const g=typeof o!="number"?Ht:a(o);u>g&&(u=g);let m=!1,h;for(;!m;)h=c(),m=h.length<=g&&h.length>=u;return h}function c(){return ct[s(ct.length)]}function a(u){return u<Wt&&(u=Wt),u>Ht&&(u=Ht),u}function s(u){const g=t?t():Math.random();return Math.floor(g*u)}if(e===void 0)return r();if(typeof e=="number")e={exactly:e};else if(Object.keys(i).length===0)return r();e.exactly&&(e.min=e.exactly,e.max=e.exactly),typeof e.wordsPerString!="number"&&(e.wordsPerString=1),typeof e.formatter!="function"&&(e.formatter=u=>u),typeof e.separator!="string"&&(e.separator=" ");const l=e.min+s(e.max+1-e.min);let f=[],p="",d=0;for(let u=0;u<l*e.wordsPerString;u++)d===e.wordsPerString-1?p+=e.formatter(r(),d):p+=e.formatter(r(),d)+e.separator,d++,(u+1)%e.wordsPerString===0&&(f.push(p),p="",d=0);return typeof e.join=="string"&&(f=f.join(e.join)),f}const en="LoopSchedule",sl="Fixed-headway timetable on a one-way loop.",fi=e=>`${e}×`,hi=e=>`${e.toFixed(1)}×`;function gi(){const e=rl({exactly:1,minLength:3,maxLength:8});return Array.isArray(e)?e[0]??"seed":e}function pn(e,t){const n=t.airport!==void 0;e.compareToggle.disabled=n,e.paneA.trigger.disabled=n,e.paneB.trigger.disabled=n,e.paneA.repoTrigger.disabled=n,e.paneB.repoTrigger.disabled=n;for(const o of[e.paneA,e.paneB]){const i=o.repoTrigger.closest(".pane-section");i instanceof HTMLElement&&(i.hidden=n),n&&(o.name.textContent=en,o.desc.textContent=sl)}return n&&(e.compareToggle.checked=!1,e.layout.dataset.mode="single"),n}function al(e,t){const n=q(e.scenario);t.seedInput.value=e.seed,t.speedInput.value=String(e.speed),t.speedLabel.textContent=fi(e.speed),t.intensityInput.value=String(e.intensity),t.intensityLabel.textContent=hi(e.intensity),le(t.paneA,e.strategyA),le(t.paneB,e.strategyB),ce(t.paneA,e.repositionA),ce(t.paneB,e.repositionB),Bo(t,e.scenario),pn(t,n)?e.compare=!1:(t.compareToggle.checked=e.compare,t.layout.dataset.mode=e.compare?"compare":"single"),Object.keys(e.overrides).length>0&&ui(t,!0),ht(n,e.overrides,t)}function Ae(e,t){const n=!e.shortcutSheet.hidden;t!==n&&(e.shortcutSheet.hidden=!t,t?e.shortcutSheetClose.focus():e.shortcutsBtn.focus())}function mi(e,t){const n=e.traffic.phases().length>0;t.phaseStrip&&(t.phaseStrip.hidden=!n);const o=t.phaseLabel;if(!o)return;const i=n&&e.traffic.currentPhaseLabel()||"—";o.textContent!==i&&(o.textContent=i)}function bi(e,t){if(!t.phaseProgress)return;const o=`${Math.round(e.traffic.progressInPhase()*1e3)/10}%`;t.phaseProgress.style.width!==o&&(t.phaseProgress.style.width=o)}function cl(e){if(e.length<2)return{d:"M 0 13 L 100 13",lastX:100,lastY:13};let t=e[0]??0,n=e[0]??0;for(let s=1;s<e.length;s++){const l=e[s];l!==void 0&&(l<t&&(t=l),l>n&&(n=l))}const o=n-t,i=e.length;let r="",c=0,a=7;for(let s=0;s<i;s++){const l=s/(i-1)*100,f=o>0?13-((e[s]??0)-t)/o*12:7;r+=`${s===0?"M":"L"} ${l.toFixed(2)} ${f.toFixed(2)} `,c=l,a=f}return{d:r.trim(),lastX:c,lastY:a}}const Nt="http://www.w3.org/2000/svg",tn=[["wait avg","avg_wait_s"],["wait max","max_wait_s"],["delivered","delivered"],["abandoned","abandoned"],["util","utilization"]];function ll(e,t){switch(t){case"avg_wait_s":return`${e.avg_wait_s.toFixed(1)} s`;case"max_wait_s":return`${e.max_wait_s.toFixed(1)} s`;case"delivered":return String(e.delivered);case"abandoned":return String(e.abandoned);case"utilization":return`${(e.utilization*100).toFixed(0)}%`}}function dl(e,t,n){const o=So(e,n),i=So(t,n),r=o-i,c=r>0?"▴":"▾",a=r>0?"+":r<0?"−":"",s=Math.abs(r);switch(n){case"avg_wait_s":case"max_wait_s":return`${c} ${a}${s.toFixed(1)} s`;case"delivered":case"abandoned":return`${c} ${a}${s.toFixed(0)}`;case"utilization":return`${c} ${a}${(s*100).toFixed(0)}%`}}function So(e,t){switch(t){case"avg_wait_s":return e.avg_wait_s;case"max_wait_s":return e.max_wait_s;case"delivered":return e.delivered;case"abandoned":return e.abandoned;case"utilization":return e.utilization}}function pl(e,t){const n=(u,g,m,h)=>Math.abs(u-g)<m?["tie","tie"]:(h?u>g:u<g)?["win","lose"]:["lose","win"],[o,i]=n(e.avg_wait_s,t.avg_wait_s,.05,!1),[r,c]=n(e.max_wait_s,t.max_wait_s,.05,!1),[a,s]=n(e.delivered,t.delivered,.5,!0),[l,f]=n(e.abandoned,t.abandoned,.5,!1),[p,d]=n(e.utilization,t.utilization,.005,!0);return{a:{avg_wait_s:o,max_wait_s:r,delivered:a,abandoned:l,utilization:p},b:{avg_wait_s:i,max_wait_s:c,delivered:s,abandoned:f,utilization:d}}}function wo(e){const t=document.createDocumentFragment();for(const[n]of tn){const o=ie("div","metric-row"),i=document.createElementNS(Nt,"svg");i.classList.add("metric-spark"),i.setAttribute("viewBox","0 0 100 14"),i.setAttribute("preserveAspectRatio","none"),i.appendChild(document.createElementNS(Nt,"path"));const r=document.createElementNS(Nt,"circle");r.classList.add("metric-spark-dot"),r.setAttribute("r","1.4"),i.appendChild(r),o.append(ie("span","metric-k",n),ie("span","metric-v"),ie("span","metric-d"),i),t.appendChild(o)}e.replaceChildren(t)}function qt(e,t,n,o,i){const r=e.children;for(let c=0;c<tn.length;c++){const a=r[c];if(!a)continue;const s=tn[c];if(!s)continue;const l=s[1],f=n?n[l]:"";a.dataset.verdict!==f&&(a.dataset.verdict=f);const p=a.children[1],d=ll(t,l);p.textContent!==d&&(p.textContent=d);const u=a.children[2],m=i!==null&&f!=="tie"&&f!==""?dl(t,i,l):"";u.textContent!==m&&(u.textContent=m);const h=a.children[3],b=h.firstElementChild,w=h.children[1],k=cl(o[l]);b.getAttribute("d")!==k.d&&b.setAttribute("d",k.d);const v=k.lastX.toFixed(2),S=k.lastY.toFixed(2);w.getAttribute("cx")!==v&&w.setAttribute("cx",v),w.getAttribute("cy")!==S&&w.setAttribute("cy",S)}}const ul=200;function vi(e,t){e.traffic.setPhases(t.phases),e.traffic.setIntensity(e.permalink.intensity),e.traffic.setPatienceTicks(t.abandonAfterSec?Math.round(t.abandonAfterSec*60):0)}async function oe(e,t){const n=++e.initToken;t.loader.classList.add("show");const o=q(e.permalink.scenario);e.traffic=new Do(Ao(e.permalink.seed)),vi(e,o),Ce(e.paneA),Ce(e.paneB),e.paneA=null,e.paneB=null;try{const i=await qn(t.paneA,e.permalink.strategyA,e.permalink.repositionA,o,e.permalink.overrides);le(t.paneA,e.permalink.strategyA),ce(t.paneA,e.permalink.repositionA),wo(t.paneA.metrics);let r=null;if(e.permalink.compare)try{r=await qn(t.paneB,e.permalink.strategyB,e.permalink.repositionB,o,e.permalink.overrides),le(t.paneB,e.permalink.strategyB),ce(t.paneB,e.permalink.repositionB),wo(t.paneB.metrics)}catch(c){throw Ce(i),c}if(n!==e.initToken){Ce(i),Ce(r);return}e.paneA=i,e.paneB=r,e.seeding=o.seedSpawns>0?{remaining:o.seedSpawns}:null,mi(e,t),bi(e,t),ht(o,e.permalink.overrides,t)}catch(i){throw n===e.initToken&&N(t.toast,`Init failed: ${i.message}`),i}finally{n===e.initToken&&t.loader.classList.remove("show")}}function fl(e){if(!e.seeding||!e.paneA)return;const t=e.paneA.sim.snapshot(),n=4/60;for(let o=0;o<ul&&e.seeding.remaining>0;o++){const i=e.traffic.drainSpawns(t,n);for(const r of i)if(ti(e,c=>{const a=c.sim.spawnRider(r.originStopId,r.destStopId,r.weight,r.patienceTicks);a.kind==="err"&&console.warn(`spawnRider failed (seed): ${a.error}`)}),e.seeding.remaining-=1,e.seeding.remaining<=0)break}e.seeding.remaining<=0&&(vi(e,q(e.permalink.scenario)),e.seeding=null)}function hl(e,t){const n=()=>oe(e,t),o={renderPaneStrategyInfo:le,renderPaneRepositionInfo:ce,refreshStrategyPopovers:()=>{xe(e,t,n),Me(e,t,n)},renderTweakPanel:()=>{const r=q(e.permalink.scenario);ht(r,e.permalink.overrides,t)},applyGating:r=>pn(t,r)};t.scenarioCards.addEventListener("click",r=>{const c=r.target;if(!(c instanceof HTMLElement))return;const a=c.closest(".scenario-card");if(!a)return;const s=a.dataset.scenarioId;!s||s===e.permalink.scenario||Fo(e,t,s,n,o)}),co(e,t,t.paneA,n),co(e,t,t.paneB,n),ro(e,t,t.paneA,n),ro(e,t,t.paneB,n),xe(e,t,n),Me(e,t,n),t.compareToggle.addEventListener("change",()=>{e.permalink={...e.permalink,compare:t.compareToggle.checked},G(e.permalink),t.layout.dataset.mode=e.permalink.compare?"compare":"single",xe(e,t,n),Me(e,t,n),oe(e,t).then(()=>{N(t.toast,e.permalink.compare?"Compare on":"Compare off")})}),t.seedInput.addEventListener("change",()=>{const r=t.seedInput.value.trim()||W.seed;t.seedInput.value=r,r!==e.permalink.seed&&(e.permalink={...e.permalink,seed:r},G(e.permalink),oe(e,t))}),t.seedShuffleBtn.addEventListener("click",()=>{const r=gi();t.seedInput.value=r,e.permalink={...e.permalink,seed:r},G(e.permalink),oe(e,t).then(()=>{N(t.toast,`Seed: ${r}`)})}),t.speedInput.addEventListener("input",()=>{const r=Number(t.speedInput.value);e.permalink.speed=r,t.speedLabel.textContent=fi(r)}),t.speedInput.addEventListener("change",()=>{G(e.permalink)}),t.intensityInput.addEventListener("input",()=>{const r=Number(t.intensityInput.value);e.permalink.intensity=r,e.traffic.setIntensity(r),t.intensityLabel.textContent=hi(r)}),t.intensityInput.addEventListener("change",()=>{G(e.permalink)});const i=()=>{const r=e.running?"Pause":"Play";t.playBtn.dataset.state=e.running?"running":"paused",t.playBtn.setAttribute("aria-label",r),t.playBtn.title=r};i(),t.playBtn.addEventListener("click",()=>{e.running=!e.running,i()}),t.resetBtn.addEventListener("click",()=>{oe(e,t),N(t.toast,"Reset")}),t.tweakBtn.addEventListener("click",()=>{const r=t.tweakBtn.getAttribute("aria-expanded")!=="true";ui(t,r)});for(const r of Se){const c=t.tweakRows[r];vn(c.dec,()=>{je(e,t,r,-1,n)}),vn(c.inc,()=>{je(e,t,r,1,n)}),c.reset.addEventListener("click",()=>{Bc(e,t,r,n)}),c.root.addEventListener("keydown",a=>{a.key==="ArrowUp"||a.key==="ArrowRight"?(a.preventDefault(),je(e,t,r,1,n)):(a.key==="ArrowDown"||a.key==="ArrowLeft")&&(a.preventDefault(),je(e,t,r,-1,n))})}t.tweakResetAllBtn.addEventListener("click",()=>{Fc(e,t,n)}),t.shareBtn.addEventListener("click",()=>{const r=xo(e.permalink),c=`${window.location.origin}${window.location.pathname}${r}`;window.history.replaceState(null,"",r),navigator.clipboard.writeText(c).then(()=>{N(t.toast,"Permalink copied")},()=>{N(t.toast,"Permalink copied")})}),t.shortcutsBtn.addEventListener("click",()=>{Ae(t,t.shortcutSheet.hidden)}),t.shortcutSheetClose.addEventListener("click",()=>{Ae(t,!1)}),t.shortcutSheet.addEventListener("click",r=>{r.target===t.shortcutSheet&&Ae(t,!1)}),gl(e,t,o),xc(t)}function gl(e,t,n){window.addEventListener("keydown",o=>{if(e.permalink.mode==="quest")return;if(o.target instanceof HTMLElement){const r=o.target.tagName;if(r==="INPUT"||r==="TEXTAREA"||r==="SELECT"||o.target.isContentEditable||o.target.closest(".monaco-editor"))return}if(o.metaKey||o.ctrlKey||o.altKey)return;switch(o.key){case" ":{o.preventDefault(),t.playBtn.click();return}case"r":case"R":{o.preventDefault(),t.resetBtn.click();return}case"c":case"C":{o.preventDefault(),t.compareToggle.click();return}case"s":case"S":{o.preventDefault(),t.shareBtn.click();return}case"t":case"T":{o.preventDefault(),t.tweakBtn.click();return}case"?":case"/":{o.preventDefault(),Ae(t,t.shortcutSheet.hidden);return}case"Escape":{if(pi(t)||di(t)){o.preventDefault(),ft(t);return}t.shortcutSheet.hidden||(o.preventDefault(),Ae(t,!1));return}}const i=Number(o.key);if(Number.isInteger(i)&&i>=1&&i<=Le.length){const r=Le[i-1];if(!r)return;r.id!==e.permalink.scenario&&(o.preventDefault(),Fo(e,t,r.id,()=>oe(e,t),n))}})}const Ve="elevator-core playground",Gt="In-browser playground for elevator-core: a deterministic, engine-agnostic Rust simulation library for Bevy, Unity, Godot, and the browser.";function ko(e){Ii(ml(e))}function ml(e){if(e.mode==="quest")return{title:`Quest curriculum — ${Ve}`,description:"Write a TypeScript dispatch controller and watch it drive the cars. A 15-stage curriculum that teaches the elevator-core API one primitive at a time."};const t=q(e.scenario),n=t.label;if(t.airport!==void 0){const l=`${n}: ${en} dispatch — ${Ve}`,f=`Watch ${en} dispatch handle live rider traffic on the ${n.toLowerCase()} scenario. ${Gt}`;return{title:l,description:f}}const o=ye[e.strategyA],i=ye[e.strategyB],r=Be[e.repositionA],c=Be[e.repositionB];if(e.compare){const l=`${n}: ${o} vs ${i} — ${Ve}`,f=`Compare ${o} (parking: ${r}) against ${i} (parking: ${c}) dispatch on the ${n.toLowerCase()} scenario. ${Gt}`;return{title:l,description:f}}const a=`${n}: ${o} dispatch — ${Ve}`,s=`Watch ${o} dispatch (parking: ${r}) handle live rider traffic on the ${n.toLowerCase()} scenario. ${Gt}`;return{title:a,description:s}}function _o(e,t){e.sim.step(t);const n=e.sim.drainEvents();if(n.length===0)return null;const o=e.sim.snapshot();ta(e,n,o);const i=new Map;for(const r of o.cars)i.set(r.id,r.line);for(const r of n)if(r.kind==="elevator-assigned"){const c=i.get(r.elevator);c!==void 0&&e.renderer.pushAssignment(r.stop,r.elevator,c)}return o}function bl(e){const t=e.paneA;if(!t?.latestMetrics)return;const n=e.paneB;if(n?.latestMetrics){const o=pl(t.latestMetrics,n.latestMetrics);qt(t.metricsEl,t.latestMetrics,o.a,t.metricHistory,n.latestMetrics),qt(n.metricsEl,n.latestMetrics,o.b,n.metricHistory,t.latestMetrics)}else qt(t.metricsEl,t.latestMetrics,null,t.metricHistory,null);Un(t),n&&Un(n)}function vl(e,t){let n=0;const o=()=>{const i=performance.now(),r=(i-e.lastFrameTime)/1e3;e.lastFrameTime=i;const c=e.paneA,a=e.paneB,s=c!==null&&(!e.permalink.compare||a!==null);if(e.running&&e.ready&&s){const l=e.permalink.speed;let f=_o(c,l);a&&_o(a,l),e.seeding&&(fl(e),f=null);const d=Math.min(r,4/60)*l;let u=[];if(!e.seeding){const b=f??c.sim.snapshot();u=e.traffic.drainSpawns(b,d),f=b}for(const b of u)ti(e,w=>{const k=w.sim.spawnRider(b.originStopId,b.destStopId,b.weight,b.patienceTicks);k.kind==="err"&&console.warn(`spawnRider failed: ${k.error}`)});const g=e.permalink.speed,m=e.traffic.currentPhaseRatio(),h=u.length>0||f===null?c.sim.snapshot():f;Gn(c,h,g,m),a&&Gn(a,a.sim.snapshot(),g,m),bl(e),(n+=1)%4===0&&(mi(e,t),bi(e,t))}requestAnimationFrame(o)};requestAnimationFrame(o)}async function yl(){$o().catch(()=>{});const t=ia(),n=new URLSearchParams(window.location.search).has("k"),o={...W,...Qi(window.location.search)};if(!n){o.seed=gi();const s=new URL(window.location.href);s.searchParams.set("k",o.seed),window.history.replaceState(null,"",s.toString())}ir(o);const i=q(o.scenario),r=new URLSearchParams(window.location.search);i.defaultReposition!==void 0&&(r.has("pa")||(o.repositionA=i.defaultReposition),r.has("pb")||(o.repositionB=i.defaultReposition)),!r.has("c")&&typeof window.matchMedia=="function"&&window.matchMedia("(max-width: 767px) and (orientation: portrait)").matches&&(o.compare=!1),o.overrides=Co(i,o.overrides),ar(o.mode),cr(o.mode),al(o,t);const c=fr(t.toast);c(o.scenario),Cn(s=>{c(s.scenario)});const a={running:!0,ready:!1,permalink:o,paneA:null,paneB:null,traffic:new Do(Ao(o.seed)),lastFrameTime:performance.now(),initToken:0,seeding:null};hl(a,t),Cn(ko),ko(o),Ei(),await oe(a,t),pn(t,i),a.ready=!0,vl(a,t),a.permalink.mode==="quest"&&await Mc(a,t.toast)}yl();export{st as _};
