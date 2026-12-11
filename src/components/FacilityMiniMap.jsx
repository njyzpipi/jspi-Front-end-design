import { useEffect, useMemo } from 'react';
import { CircleMarker, ImageOverlay, MapContainer, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { facilityKindMeta, sourceTypeMeta } from '../data/intel/meta.js';

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    map.fitBounds(points, { padding: [26, 26], maxZoom: 5 });
  }, [map, points]);
  return null;
}

export default function FacilityMiniMap({ facilities, sources, activeFacilityId, onSelect, onLocate }) {
  const facilityPoints = useMemo(() => facilities
    .filter(item => Array.isArray(item.coords) && item.coords.length === 2)
    .map(item => ({ ...item, position: [item.coords[1], item.coords[0]], color: facilityKindMeta[item.kind]?.color ?? '#9fb7c9' })), [facilities]);
  const sourcePoints = useMemo(() => sources
    .filter(item => Array.isArray(item.coords) && item.coords.length === 2)
    .map(item => ({ ...item, position: [item.coords[1], item.coords[0]], color: sourceTypeMeta[item.type]?.color ?? '#6fd0ec' })), [sources]);
  const points = useMemo(() => [...facilityPoints, ...sourcePoints].map(item => item.position), [facilityPoints, sourcePoints]);

  return <div className="intel-minimap">
    <MapContainer center={[49, 12]} zoom={3} minZoom={1.5} maxZoom={7} scrollWheelZoom={false}
      attributionControl={false} className="intel-minimap-canvas">
      <ImageOverlay url="/assets/world/atlas-relief.jpg" bounds={[[-90, -180], [90, 180]]} opacity={0.92} interactive={false} />
      <FitBounds points={points} />
      {sourcePoints.map(source => <CircleMarker key={'source-' + source.id} center={source.position} radius={4}
        pathOptions={{ color: source.color, fillColor: source.color, fillOpacity: 0.75, weight: 1, dashArray: '2 2' }}>
        <Tooltip direction="top" offset={[0, -5]}>{source.name} · 来源站</Tooltip>
      </CircleMarker>)}
      {facilityPoints.map(facility => <CircleMarker key={facility.id} center={facility.position}
        radius={facility.id === activeFacilityId ? 8 : 6}
        pathOptions={{ color: facility.color, fillColor: facility.color, fillOpacity: 0.92, weight: 2 }}
        eventHandlers={{
          click: () => {
            onSelect?.(facility);
            onLocate?.(facility);
          }
        }}>
        <Tooltip direction="top" offset={[0, -6]}>{facility.name} · {facilityKindMeta[facility.kind]?.label ?? facility.kind}</Tooltip>
      </CircleMarker>)}
    </MapContainer>
    <div className="intel-minimap-legend">
      <span><i className="facility" />设施</span>
      <span><i className="source" />来源站</span>
      <small>点击圆点定位到主地图</small>
    </div>
  </div>;
}
