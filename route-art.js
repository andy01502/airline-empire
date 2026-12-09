// Route photo overrides and lightweight airline operations management.
const destinationPhotoOverrides = {
  Athens: 'https://images.unsplash.com/photo-1603565816030-6b389eeb23cb?auto=format&fit=crop&w=900&q=80',
  Boston: 'https://commons.wikimedia.org/wiki/Special:FilePath/Charlestown,_Boston,_United_States_(Unsplash_zrYIivWcw0I).jpg?width=900',
  Nairobi: 'https://images.unsplash.com/photo-1611867967138-0fa17b4e9a2f?auto=format&fit=crop&w=900&q=80'
};
for (const [destination, image] of Object.entries(destinationPhotoOverrides)) {
  const route = routeTemplates.find(item => item.from === 'London' && item.to === destination);
  if (route) route.image = image;
}

// Ensure the airline-name setup form submits reliably.
document.addEventListener('submit', event => {
  if (event.target.id !== 'nameSetupForm') return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const input = document.getElementById('airlineNameInput');
  const error = document.getElementById('nameSetupError');
  const name = input.value.trim().replace(/\s+/g, ' ').slice(0, 40);
  if (name.length < 2) {
    error.textContent = 'Please enter at least 2 characters.';
    input.focus();
    return;
  }
  game.airlineName = name;
  localStorage.setItem('airlineEmpireName', name);
  game.news = [{text:`${name} opened for business.`,month:'Jan 2027'}];
  document.getElementById('airlineName').textContent = name;
  document.getElementById('nameSetup').classList.add('hidden');
  saveGame();
  update();
  toast(`${name} is ready for takeoff`);
}, true);

const operationsStyle = document.createElement('style');
operationsStyle.textContent = `
.operations-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:18px}.ops-stat,.ops-panel{background:#fff;border:1px solid var(--line);border-radius:10px;padding:18px}.ops-stat span,.ops-stat strong,.ops-stat small{display:block}.ops-stat span,.ops-stat small{color:var(--muted)}.ops-stat strong{font-size:23px;margin:6px 0}.ops-layout{display:grid;grid-template-columns:1fr 1fr;gap:16px}.ops-list{display:grid;gap:10px}.ops-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}.ops-row:last-child{border-bottom:0}.ops-row small{display:block;color:var(--muted);margin-top:3px}.ops-actions{display:flex;align-items:center;gap:8px}.ops-actions button{border:0;border-radius:6px;padding:7px 10px;background:var(--blue);color:#fff;font-weight:700}.ops-actions button.secondary{background:#edf3fb;color:var(--blue)}.ops-actions button:disabled{opacity:.45;cursor:not-allowed}.ops-note{color:var(--muted);line-height:1.5}.ops-empty{padding:10px 0;color:var(--muted)}@media(max-width:700px){.operations-summary{grid-template-columns:1fr}.ops-layout{grid-template-columns:1fr}}`;
document.head.appendChild(operationsStyle);

const staffRoles = {
  pilots:{label:'Pilots',salary:12500,signing:18000,icon:'✈'},
  cabin:{label:'Cabin crew',salary:4500,signing:6000,icon:'◉'},
  ground:{label:'Ground staff',salary:3200,signing:4000,icon:'⌂'},
  managers:{label:'Operations managers',salary:7000,signing:10000,icon:'▣'}
};
const baseAirports = new Set(['London']);
const airportSetupCost = 300000;
const airportMonthlyCost = 25000;
const opsMoney = amount => '£' + Math.round(amount).toLocaleString('en-GB');
function ensureOperationsData(){
  if (!Array.isArray(game.airports)) game.airports = ['London'];
  if (!game.airports.includes('London')) game.airports.unshift('London');
  if (!game.staff || typeof game.staff !== 'object') game.staff = {pilots:0,cabin:0,ground:0,managers:0};
  for (const role of Object.keys(staffRoles)) game.staff[role] = Math.max(0,Number(game.staff[role])||0);
}
function allAirportCities(){return [...new Set(routeTemplates.map(route=>route.to))].filter(city=>city!=='London').sort((a,b)=>a.localeCompare(b))}
function airportCountry(city){return routeTemplates.find(route=>route.to===city)?.country||'International'}
function staffMonthlyCost(){return Object.entries(staffRoles).reduce((sum,[key,role])=>sum+(game.staff[key]||0)*role.salary,0)}
function airportMonthlyTotal(){return (game.airports||[]).filter(city=>!baseAirports.has(city)).length*airportMonthlyCost}
function operationsMonthlyTotal(){return staffMonthlyCost()+airportMonthlyTotal()}
function installOperationsPage(){
  const nav=document.querySelector('nav');
  if(!document.querySelector('[data-page="operations"]')){
    const button=document.createElement('button');button.className='nav-btn';button.dataset.page='operations';button.innerHTML='⚙ <span>Airports & Staff</span>';
    const financeButton=document.querySelector('[data-page="finance"]');nav.insertBefore(button,financeButton||null);button.addEventListener('click',()=>showPage('operations'));
  }
  if(!document.getElementById('operations')){
    const section=document.createElement('section');section.id='operations';section.className='page';section.innerHTML=`
      <div class="section-head"><div><p class="eyebrow">COMPANY OPERATIONS</p><h2>Airports &amp; staff</h2></div></div>
      <div class="operations-summary"><article class="ops-stat"><span>Monthly operating overhead</span><strong id="opsMonthlyCost">£0</strong><small>Staff salaries and airport leases</small></article><article class="ops-stat"><span>Airports operated</span><strong id="opsAirportCount">1</strong><small>London is your home hub</small></article><article class="ops-stat"><span>Employees</span><strong id="opsStaffCount">0</strong><small>Hire and manage your team</small></article></div>
      <div class="ops-layout"><article class="ops-panel"><div class="panel-head"><div><p class="eyebrow">NETWORK INFRASTRUCTURE</p><h2>Airports</h2></div></div><p class="ops-note">Acquire destination airports before launching routes. Each new airport has a one-time setup cost and a monthly lease.</p><div id="airportList" class="ops-list"></div></article>
      <article class="ops-panel"><div class="panel-head"><div><p class="eyebrow">YOUR TEAM</p><h2>Staffing</h2></div></div><p class="ops-note">Recruitment has a one-time fee. Salaries are deducted automatically at the end of each month.</p><div id="staffList" class="ops-list"></div></article></div>`;
    document.querySelector('main').insertBefore(section,document.querySelector('.footer-bar'));
  }
}
function renderOperations(){
  if(!document.getElementById('operations'))return;
  ensureOperationsData();
  const cities=allAirportCities();
  document.getElementById('opsMonthlyCost').textContent=opsMoney(operationsMonthlyTotal());
  document.getElementById('opsAirportCount').textContent=game.airports.length;
  document.getElementById('opsStaffCount').textContent=Object.values(game.staff).reduce((a,b)=>a+b,0);
  document.getElementById('airportList').innerHTML=cities.map(city=>{
    const owned=game.airports.includes(city);
    const serving=game.routes.some(route=>route.to===city);
    return `<div class="ops-row"><div><strong>${escapeHTML(city)}${city==='London'?' · Home hub':''}</strong><small>${escapeHTML(airportCountry(city))} · ${owned?(city==='London'?'No lease fee':opsMoney(airportMonthlyCost)+'/month'):'Setup '+opsMoney(airportSetupCost)}</small></div><div class="ops-actions">${owned?`<span class="tag">${serving?'Serving route':'Owned'}</span>`:`<button data-buy-airport="${escapeHTML(city)}" ${game.cash<airportSetupCost?'disabled':''}>Acquire</button>`}</div></div>`;
  }).join('');
  document.getElementById('staffList').innerHTML=Object.entries(staffRoles).map(([key,role])=>{
    const count=game.staff[key]||0;
    return `<div class="ops-row"><div><strong>${role.icon} ${role.label} · ${count}</strong><small>${opsMoney(role.salary)}/month each · ${opsMoney(role.signing)} hiring fee</small></div><div class="ops-actions"><button class="secondary" data-fire-staff="${key}" ${count===0?'disabled':''} aria-label="Release one ${role.label}">−</button><button data-hire-staff="${key}" ${game.cash<role.signing?'disabled':''} aria-label="Hire one ${role.label}">Hire +</button></div></div>`;
  }).join('');
  document.querySelectorAll('[data-buy-airport]').forEach(button=>button.onclick=()=>acquireAirport(button.dataset.buyAirport));
  document.querySelectorAll('[data-hire-staff]').forEach(button=>button.onclick=()=>hireStaff(button.dataset.hireStaff));
  document.querySelectorAll('[data-fire-staff]').forEach(button=>button.onclick=()=>releaseStaff(button.dataset.fireStaff));
}
function acquireAirport(city){
  ensureOperationsData();
  if(game.airports.includes(city))return;
  if(game.cash<airportSetupCost)return toast('Not enough cash to acquire this airport');
  game.cash-=airportSetupCost;game.airports.push(city);news(`Acquired ${city} airport for ${opsMoney(airportSetupCost)}.`);toast(`${city} airport acquired`);update();
}
function hireStaff(roleKey){
  ensureOperationsData();const role=staffRoles[roleKey];if(!role)return;
  if(game.cash<role.signing)return toast('Not enough cash for the recruitment fee');
  game.cash-=role.signing;game.staff[roleKey]++;news(`Hired a ${role.label.toLowerCase()} member.`);toast(`${role.label} hired`);update();
}
function releaseStaff(roleKey){
  ensureOperationsData();if(!staffRoles[roleKey]||game.staff[roleKey]<1)return;
  game.staff[roleKey]--;news(`Released a ${staffRoles[roleKey].label.toLowerCase()} member.`);toast(`${staffRoles[roleKey].label} team reduced`);update();
}

installOperationsPage();
ensureOperationsData();
const originalUpdate=update;
update=function(){originalUpdate();renderOperations()};
const originalOpenRoute=openRoute;
openRoute=function(id){
  const route=routeTemplates.find(item=>item.id===id);
  if(route&&!game.airports.includes(route.to))return toast(`Acquire the ${route.to} airport before launching this route`);
  return originalOpenRoute(id);
};
const originalEndMonth=endMonth;
endMonth=function(){
  originalEndMonth();
  ensureOperationsData();
  const overhead=operationsMonthlyTotal();
  if(overhead){
    game.cash-=overhead;game.expenses+=overhead;game.profit-=overhead;
    const entry=game.history[game.history.length-1];
    if(entry){entry.expenses+=overhead;entry.profit-=overhead}
    news(`Airport leases and staff salaries: ${opsMoney(overhead)}.`);
    update();
  }
};
renderOperations();
renderRoutes();
wireImageFallbacks();
