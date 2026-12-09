// Keep destination photos for routes that had broken source URLs.
const destinationPhotoOverrides = {
  Athens: 'https://images.unsplash.com/photo-1603565816030-6b389eeb23cb?auto=format&fit=crop&w=900&q=80',
  Boston: 'https://commons.wikimedia.org/wiki/Special:FilePath/Charlestown,_Boston,_United_States_(Unsplash_zrYIivWcw0I).jpg?width=900'
};

for (const [destination, image] of Object.entries(destinationPhotoOverrides)) {
  const route = routeTemplates.find(item => item.from === 'London' && item.to === destination);
  if (route) route.image = image;
}

renderRoutes();
wireImageFallbacks();
