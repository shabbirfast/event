import { useEffect } from 'react'
import { useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'

export const DEFAULT_VENUE_CENTER = [24.8607, 67.0011]

export const venueMarkerIcon = L.divIcon({
  className: 'venue-map-marker',
  html: '<span class="venue-map-marker-dot"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

export function VenueMapEvents({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng)
    },
  })
  return null
}

export function RecenterVenueMap({ center, zoom }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, zoom)
  }, [map, center, zoom])
  return null
}
