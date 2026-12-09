// Route-card artwork is drawn locally with CSS, so it never depends on remote image hosts.
// This also gives routes with historically unreliable image links (including USA and Kenya)
// a consistent destination illustration instead of a broken-image placeholder.
window.renderRoutes = function renderRoutes(){
  const query=document.getElementById('routeSearch').value.toLowerCase();
  const routes=routeTemplates.filter(route=>(route.from+' '+route.to+' '+route.country).toLowerCase().includes(query));
  const skyline=['✦  ▥ ▦ ▥','▥  ▦ ▥ ▦','▦  ▥ ▥ ▦','▥  ▥ ▦ ▥','▦  ▦ ▥ ▥'];
  document.getElementById('routeGrid').innerHTML=routes.map(route=>{
    const active=game.routes.find(item=>item.id===route.id);
    const suitable=game.aircraft.find(plane=>!plane.assigned&&plane.range>=route.distance&&plane.seats>=44);
    const scene=route.id%5;
    return `<article class="route-card">
      <div class="route-image-wrap route-scene scene-${scene}" role="img" aria-label="Illustration of ${escapeHTML(route.to)}, ${escapeHTML(route.country)}">
        <span class="scene-sun" aria-hidden="true"></span><span class="scene-horizon" aria-hidden="true"></span>
        <span class="scene-skyline" aria-hidden="true">${skyline[scene]}</span>
        <div class="route-cities">${escapeHTML(route.from)} → ${escapeHTML(route.to)}</div>
      </div>
      <div class="route-info"><span class="tag">${escapeHTML(route.country)}</span><h3>${route.distance.toLocaleString()} km</h3>
        <div class="spec-grid"><div><span>Potential</span><strong>${money(route.baseRevenue)}</strong></div><div><span>Demand</span><strong>${Math.round(route.demand*100)}%</strong></div></div>
        <div class="buy-row"><strong>${active?'Operating':suitable?'Available':'Requires aircraft'}</strong><button class="buy-btn" data-route="${route.id}" ${active?'disabled':''}>${active?'Open':'Launch'}</button></div>
      </div>
    </article>`;
  }).join('');
  document.querySelectorAll('[data-route]').forEach(button=>button.onclick=()=>openRoute(Number(button.dataset.route)));
};
// game.js renders once before this file is loaded; render once again with local artwork.
window.renderRoutes();
