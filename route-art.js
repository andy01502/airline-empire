// Ensure the Athens route uses a reliable, route-specific destination image.
// This file loads after game.js, so refresh the route cards after updating the data.
const athensRoute = routeTemplates.find(route => route.from === 'London' && route.to === 'Athens');
if (athensRoute) {
  athensRoute.image = 'https://images.unsplash.com/photo-1603565816030-6b389eeb23cb?auto=format&fit=crop&w=900&q=80';
  renderRoutes();
}
