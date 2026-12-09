// Fix missing destination photos for Nairobi and the Athens/Boston route overrides.
const destinationPhotoOverrides = {
  Athens: 'https://images.unsplash.com/photo-1603565816030-6b389eeb23cb?auto=format&fit=crop&w=900&q=80',
  Boston: 'https://commons.wikimedia.org/wiki/Special:FilePath/Charlestown,_Boston,_United_States_(Unsplash_zrYIivWcw0I).jpg?width=900',
  Nairobi: 'https://images.unsplash.com/photo-1611867967138-0fa17b4e9a2f?auto=format&fit=crop&w=900&q=80'
};

for (const [destination, image] of Object.entries(destinationPhotoOverrides)) {
  const route = routeTemplates.find(item => item.from === 'London' && item.to === destination);
  if (route) route.image = image;
}

renderRoutes();
wireImageFallbacks();

// Capture the setup form before the older game.js submit handler. This also
// avoids a typo in that handler's getElementById call preventing startup.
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
  game.news = [{ text: `${name} opened for business.`, month: 'Jan 2027' }];
  document.getElementById('airlineName').textContent = name;
  document.getElementById('nameSetup').classList.add('hidden');
  saveGame();
  update();
  toast(`${name} is ready for takeoff`);
}, true);
