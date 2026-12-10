import './vendor/leaflet/leaflet.js';

export function showMap(element) {
  const L = window.L;
  const leafletCss = document.createElement('link');
  leafletCss.rel = 'stylesheet';
  leafletCss.href = new URL('./vendor/leaflet/leaflet.css', import.meta.url);
  document.head.append(leafletCss);
  const map = L.map(element, { scrollWheelZoom: false, tapTolerance: 12 });
  map.zoomControl.setPosition('topright');
  const list = element.nextElementSibling;
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  const markers = new Map();
  for (const item of list.children) {
    const coordinates = item.dataset.coordinates;
    const name = item.querySelector('strong').textContent;
    const popup = document.createElement('div');
    popup.className = 'map-popup';
    for (const child of item.children) popup.append(child.cloneNode(true));
    const marker = L.marker(coordinates.split(',').map(Number), {
      title: name, alt: name, icon: L.divIcon({ className: 'salon-pin', html: '<span></span>', iconSize: [30, 38], iconAnchor: [15, 38], popupAnchor: [0, -36] }),
    }).addTo(map).bindPopup(popup);
    markers.set(coordinates, marker);
  }
  const points = [...markers.values()].map(marker => marker.getLatLng());
  function fit() {
    map.invalidateSize();
    if (points.length === 1) map.setView(points[0], 16);
    else map.fitBounds(L.latLngBounds(points), {padding: [38, 44], maxZoom: 13});
  }
  fit();
  leafletCss.addEventListener('load', fit, {once:true});
  let successful = false;
  tiles.once('tileload', () => { successful = true; list.hidden = true; });
  tiles.on('tileerror', () => { if (!successful) list.hidden = false; });
  for (const link of document.querySelectorAll('[data-locate]')) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const marker = markers.get(link.dataset.locate);
      if (!marker) return;
      event.preventDefault();
      element.scrollIntoView({ block: 'center', behavior: 'instant' });
      map.setView(marker.getLatLng(), 16);
      marker.openPopup();
    });
  }
}
