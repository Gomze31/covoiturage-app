import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, LayerGroup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapPin } from 'lucide-react';

// Fix for default marker icons in React Leaflet with Vite
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconRetinaUrl: iconRetina,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Simple geocoding mapping for demo purposes, since real geocoding needs API keys
const CITY_COORDS = {
  'paris': [48.8566, 2.3522],
  'lyon': [45.7640, 4.8357],
  'marseille': [43.2965, 5.3698],
  'nice': [43.7102, 7.2620],
  'bordeaux': [44.8378, -0.5792],
  'toulouse': [43.6047, 1.4442],
  'lille': [50.6292, 3.0573],
  'strasbourg': [48.5734, 7.7521],
  'nantes': [47.2184, -1.5536],
  'rennes': [48.1173, -1.6778],
  'montpellier': [43.6108, 3.8767]
};

const getCoords = (city) => {
  if (!city || typeof city !== 'string') return null;
  const normalized = city.toLowerCase().trim();
  return CITY_COORDS[normalized] || null;
};

export default function TripMap({ trips }) {
  // Center of France
  const defaultCenter = [46.603354, 1.888334];

  return (
    <div className="w-full h-[400px] rounded-xl overflow-hidden border border-white/10 shadow-lg z-0">
      <MapContainer center={defaultCenter} zoom={5} scrollWheelZoom={false} className="w-full h-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {trips.map((trip) => {
          const start = getCoords(trip.departure);
          const end = getCoords(trip.destination);
          
          if (!start || !end) return null;

          return (
            <LayerGroup key={trip.id}>
              <Marker position={start}>
                <Popup>
                  <div className="font-semibold">{trip.departure}</div>
                  <div className="text-sm text-gray-600">Départ</div>
                </Popup>
              </Marker>
              <Marker position={end}>
                <Popup>
                  <div className="font-semibold">{trip.destination}</div>
                  <div className="text-sm text-gray-600">Arrivée</div>
                </Popup>
              </Marker>
              <Polyline 
                positions={[start, end]} 
                color="#06b6d4" // cyan-500
                weight={3}
                opacity={0.7}
                dashArray="10, 10"
              />
            </LayerGroup>
          );
        })}
      </MapContainer>
    </div>
  );
}
