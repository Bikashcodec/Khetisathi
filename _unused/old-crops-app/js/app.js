// Draws the crop pages. Edit crop info in data/crops.js and problems in data/problems.js.
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pick=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)?o[k]:null;
const P=new URLSearchParams(location.search),page=document.body.dataset.page,app=$("#app");
const MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const TYPE={pest:"Pest",disease:"Disease",nutrient:"Nutrient deficiency"};
// The tiles on the Crops page. Each one links to a page of the site.
const TILES=[
["crop-list.html","Browse all crops","Climate, soil, sowing and harvest"],
["calendar.html","Farming calendar","What to sow and harvest each month"],
["fertilizer.html","Irrigation and fertilizer","Basic water and nutrient guidance"],
["problem.html","Problems and challenges","What Nepali farmers face"],
["contact.html","Contact","About the team and where to find us"]];
const row=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`;
const mtxt=a=>a.map(m=>MO[m-1]).join(", ");
const cropCard=i=>{const c=CROPS[i];return `<a class="card crop" href="crop-detail.html?id=${i}"><img src="images/${i}.svg" alt="${c.name}"><div class="cb"><b>${c.name}</b><span>${c.cat} · ${c.season}</span></div></a>`};
const opts=a=>a.map(x=>`<option>${x}</option>`).join("");
const uniq=a=>[...new Set(a)];
const notFound=(href,w)=>{app.innerHTML=`<h1>Not found</h1><p><a href="${href}">Back to ${w}</a></p>`};

const R={};
R["crops-home"]=()=>{
const m=new Date().getMonth()+1,all=Object.keys(CROPS);
let ids=all.filter(i=>CROPS[i].sow.includes(m)||CROPS[i].harvest.includes(m));
if(ids.length<4)ids=ids.concat(all.filter(i=>!ids.includes(i))).slice(0,4);
app.innerHTML=`<section class="hero"><h1>Crop knowledge for every farmer</h1><p>Crop details, a farming calendar, irrigation and fertilizer guidance, and answers to common crop problems.</p><form class="sbar" id="gosearch" action="crop-list.html"><input type="search" placeholder="Search by crop, e.g. Rice" aria-label="Search by crop" readonly><button class="btn">Search</button></form><div class="chips">${["rice","maize","wheat","potato"].map(i=>`<a href="crop-detail.html?id=${i}">${CROPS[i].name}</a>`).join("")}</div></section><div class="grid tiles">${TILES.map(t=>`<a class="card tile" href="${t[0]}"><b>${t[1]}</b><span>${t[2]}</span></a>`).join("")}</div><h2>Crops for this month</h2><div class="grid">${ids.map(cropCard).join("")}</div>`;
// Clicking the search bar opens the crop list page
$("#gosearch input").addEventListener("click",()=>{location.href="crop-list.html"});
};

R["crop-list"]=()=>{
const v=Object.values(CROPS);
app.innerHTML=`<p class="crumbs"><a href="crops.html">Crops</a> / All crops</p><h1>All crops</h1><p class="lead">Search or filter, then open a crop for full details.</p><div class="card filters"><input id="q" type="search" placeholder="Search crop name" aria-label="Search crops"><select id="cat" aria-label="Category"><option value="">All categories</option>${opts(uniq(v.map(c=>c.cat)))}</select><select id="sea" aria-label="Season"><option value="">All seasons</option>${opts(uniq(v.map(c=>c.season)))}</select></div><div class="grid" id="list"></div><p class="lead" id="none" hidden>No crops match your search.</p>`;
const f=()=>{const t=$("#q").value.trim().toLowerCase(),ids=Object.keys(CROPS).filter(i=>{const c=CROPS[i];return(c.name+" "+c.local).toLowerCase().includes(t)&&(!$("#cat").value||c.cat===$("#cat").value)&&(!$("#sea").value||c.season===$("#sea").value)});$("#list").innerHTML=ids.map(cropCard).join("");$("#none").hidden=ids.length>0};
app.addEventListener("input",f);app.addEventListener("change",f);
$("#q").value=P.get("q")||"";
f();
$("#q").focus();
};

/* ---------- crop-detail.html ---------- */
R["crop-detail"]=()=>{
const id=P.get("id"),c=pick(CROPS,id);
if(!c)return notFound("crop-list.html","all crops");
document.title=c.name+" - Khetisathi";
const pr=Object.keys(PROBLEMS).filter(p=>PROBLEMS[p].crops.includes(id));
app.innerHTML=`<p class="crumbs"><a href="crops.html">Crops</a> / <a href="crop-list.html">All crops</a> / ${c.name}</p><h1>${c.name} <small>${c.local}</small></h1><div class="tags"><span class="tag">${c.cat}</span><span class="tag y">${c.season} season</span><span class="tag">Water need: ${c.water}</span></div><div class="layout"><div class="main"><img class="hero-img" src="images/${id}.svg" alt="${c.name}"><div class="card"><h2>Overview</h2><p>${c.overview}</p></div><div class="card"><h2>Growing details</h2>${row("Climate",c.climate)}${row("Soil",c.soil)}${row("Sowing",c.sowing)}${row("Harvest",c.harvestText)}</div><div class="card"><h2>Irrigation</h2><p>${c.irrigation}</p></div><div class="card"><h2>Fertilizer</h2>${c.fert.map(f=>row(f[0],f[1])).join("")}</div></div><aside class="side"><div class="card"><h2>Common problems</h2>${pr.map(p=>`<div class="row"><a href="problem-detail.html?id=${p}">${PROBLEMS[p].name}</a><span>${TYPE[PROBLEMS[p].type]}</span></div>`).join("")}</div><div class="card"><h2>In the calendar</h2><p>Sow: ${mtxt(c.sow)}<br>Harvest: ${mtxt(c.harvest)}</p><a href="calendar.html">Open calendar</a></div><div class="card help"><h2>Need help?</h2><p>Talk to your local agriculture office.</p><a href="contact.html">Contact us</a></div></aside></div>`};

/* ---------- problem-detail.html ---------- */
R["problem-detail"]=()=>{
const id=P.get("id"),p=pick(PROBLEMS,id);
if(!p)return notFound("crops.html","crops");
document.title=p.name+" - Khetisathi";
app.innerHTML=`<p class="crumbs"><a href="crops.html">Crops</a> / ${p.name}</p><h1>${p.name}</h1><div class="tags"><span class="tag">${TYPE[p.type]}</span>${p.crops.map(c=>`<a class="tag y" href="crop-detail.html?id=${c}" style="text-decoration:none">${CROPS[c].name}</a>`).join("")}</div><div class="layout"><div class="main"><img class="hero-img" src="images/p-${p.type}.svg" alt=""><div class="card"><h2>Symptoms</h2><p>${p.symptoms}</p></div><div class="card"><h2>Cause</h2><p>${p.cause}</p></div><div class="card"><h2>Prevention</h2><p>${p.prevention}</p></div><div class="card"><h2>Treatment</h2><p>${p.treatment}</p></div></div><aside class="side"><div class="warn">Use only products recommended by your local plant protection office, and follow the label.</div><div class="card help"><h2>Need help?</h2><p>Show a sample to your local agriculture technician.</p><a href="contact.html">Contact us</a></div></aside></div>`};

R[page]();
