import { useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import { spriteMarkerLayer, MARKER_SCALES } from './SpriteMarkerLayer';
import { labelStyle, autoLabel, drawsPin, calloutStyle } from './eftMapLabels';
import { markerTipHtml } from './eftMarkerTip';

// Two basemaps, two coordinate systems:
//
//   'tiles' — mapgenie's tile pyramid. Standard EPSG:3857 Web Mercator, open
//             and unauthenticated, so Leaflet's DEFAULT CRS renders it and the
//             source's own lat/lngs land on it exactly. No calibration.
//   'svg'   — tarkov.dev's open vector maps. Their own flat coordinate space,
//             so CRS.Simple plus a per-map calibration to place markers.
//
// Leaflet fixes its CRS at construction, so the caller remounts this component
// (via `key`) when the basemap changes rather than trying to swap it in place.
//
// Markers are drawn by SpriteMarkerLayer into its own pane, which sits BELOW
// the overlay pane so routes and zones stay legible over a dense field of pins.

const SVG_CACHE = new Map();
const SPRITE_PANE = 'eftSprites';

async function loadSvg(url) {
  if (!SVG_CACHE.has(url)) {
    SVG_CACHE.set(url, fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.text();
      })
      .then((t) => new DOMParser().parseFromString(t, 'image/svg+xml').documentElement)
      .catch((err) => { SVG_CACHE.delete(url); throw err; }));
  }
  return (await SVG_CACHE.get(url)).cloneNode(true);
}

export default function MapCanvas({
  base,
  mapConfig,
  tiles,
  view,
  markers,
  categories,
  toPoint,
  activeFloor,
  found,
  pinned,
  hot,
  highlighted,
  badges,
  locks,
  markerSize = 'normal',
  detailZoom,
  markersInteractive = true,
  overlays,
  cursor,
  draftWaypoint,
  onDraftMove,
  onMarkerClick,
  onMarkerRightClick,
  onMapClick,
  onMapMove,
  onMapDown,
  onMapUp,
  onMapRightClick,
  onMapDoubleClick,
  rightClickHides = false,
  onReady,
}) {
  const hostRef = useRef(null);
  const mapRef = useRef(null);
  const spriteRef = useRef(null);
  const overlayLayerRef = useRef(null);
  const overlaysRef = useRef([]);
  const baseRef = useRef(null);
  const tipRef = useRef(null);
  const draftRef = useRef(null);
  const s = useRef({});

  s.current = {
    markers, categories, found, locks, toPoint, markersInteractive,
    onMarkerClick, onMapClick, onMapMove, onMapDown, onMapUp, onDraftMove,
    onMapRightClick, onMarkerRightClick, onMapDoubleClick, rightClickHides,
  };

  const showTip = useCallback((marker, containerPoint) => {
    const tip = tipRef.current;
    if (!tip) return;
    if (!marker) { tip.style.display = 'none'; return; }
    const byCat = new Map((s.current.categories || []).map((c) => [c.id, c]));
    const cat = byCat.get(marker.cat);
    // mapgenie's descriptions are wiki markdown, not plain text — see eftMarkerTip.
    tip.innerHTML = markerTipHtml(marker, cat, s.current.locks?.get(marker.id));
    tip.style.display = 'block';
    tip.style.left = `${containerPoint.x}px`;
    tip.style.top = `${containerPoint.y}px`;
  }, []);

  useEffect(() => {
    if (mapRef.current || !hostRef.current) return undefined;

    const map = L.map(hostRef.current, {
      crs: base === 'svg' ? L.CRS.Simple : L.CRS.EPSG3857,
      minZoom: base === 'svg' ? -6 : (tiles?.minZoom ?? 8),
      maxZoom: base === 'svg' ? 6 : (tiles?.maxZoom ?? 16),
      zoomSnap: 0.25,
      attributionControl: false,
      // Both top corners belong to the floating chrome: the filter rail runs
      // down the left edge and the map menu sits top-right.
      zoomControl: false,
      preferCanvas: true,
      // Web Mercator wraps the globe; these maps do not.
      worldCopyJump: false,
      maxBoundsViscosity: 1,
      // Handled below: a double-click on one of your waypoints renames it instead of zooming.
      doubleClickZoom: false,
    });
    mapRef.current = map;
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Below overlayPane (400) so drawn zones and routes sit over the pins.
    map.createPane(SPRITE_PANE).style.zIndex = 380;

    spriteRef.current = spriteMarkerLayer({ pane: SPRITE_PANE }).addTo(map);
    overlayLayerRef.current = L.layerGroup().addTo(map);

    // Two hit tests on purpose. `hit` is gated so a click while drawing goes
    // to the map instead of selecting a pin; `hover` never is, because knowing
    // what an icon means is exactly what you need while routing past it.
    const hover = (e) => spriteRef.current?.hitTest(e.containerPoint) || null;
    const hit = (e) => (s.current.markersInteractive ? hover(e) : null);

    map.on('click', (e) => {
      const marker = hit(e);
      if (marker) s.current.onMarkerClick?.(marker, e.originalEvent);
      else s.current.onMapClick?.([e.latlng.lat, e.latlng.lng], e.originalEvent);
    });
    map.on('mousedown', (e) => s.current.onMapDown?.([e.latlng.lat, e.latlng.lng], e.originalEvent, hit(e)));
    map.on('mouseup', (e) => s.current.onMapUp?.([e.latlng.lat, e.latlng.lng], e.originalEvent));
    map.on('mousemove', (e) => {
      showTip(hover(e), e.containerPoint);
      s.current.onMapMove?.([e.latlng.lat, e.latlng.lng], e.originalEvent);
    });
    map.on('mouseout', () => showTip(null));
    // Trey, 2026-11-29: "if I double click a waypoint I want to be able to edit the name". The handler says
    // whether it took the gesture; otherwise it is the usual double-click zoom (Shift zooms out).
    map.on('dblclick', (e) => {
      if (s.current.onMapDoubleClick?.(e.containerPoint, e.originalEvent)) return;
      map.setZoomAround(e.containerPoint, map.getZoom() + (e.originalEvent?.shiftKey ? -1 : 1));
    });
    // Right-click is "I'm done" — Leaflet fires `contextmenu` for it, and the
    // browser menu is suppressed so the gesture only means the one thing.
    // Over a pin it opens that pin's menu instead — but only when pins are
    // interactive, so a right-click that ends a route being drawn still ends it.
    map.on('contextmenu', (e) => {
      e.originalEvent?.preventDefault();
      // With "Right-click hides icons" on, an icon is right-clickable even while a route is being edited.
      const marker = s.current.rightClickHides ? hover(e) : hit(e);
      if (marker && s.current.onMarkerRightClick) {
        s.current.onMarkerRightClick(marker, e.originalEvent);
        return;
      }
      s.current.onMapRightClick?.([e.latlng.lat, e.latlng.lng], e.originalEvent);
    });

    onReady?.(map);

    return () => {
      map.remove();
      mapRef.current = null;
      spriteRef.current = null;
      // Tell the OWNER the map is gone, not just this component. `onReady` handed the
      // instance to MapView, which keeps its own ref, and nothing ever invalidated it — so
      // toggling the basemap (the only thing this effect depends on) left MapView projecting
      // through a removed map. Leaflet's remove() deletes `_mapPane` but leaves `_loaded`
      // true, so MapView's guard could not tell, and it threw `_leaflet_pos` on undefined.
      // Reported from production 2026-09-11.
      onReady?.(null);
    };
    // Mounts once per basemap; handlers read through the ref so a changed
    // callback never tears down the Leaflet instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base]);

  // --- basemap ------------------------------------------------------------
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return undefined;
    if (baseRef.current) { map.removeLayer(baseRef.current); baseRef.current = null; }

    let cancelled = false;

    if (base === 'tiles' && tiles?.url) {
      baseRef.current = L.tileLayer(tiles.url, {
        minZoom: tiles.minZoom ?? 8,
        maxZoom: tiles.maxZoom ?? 16,
        maxNativeZoom: tiles.nativeMaxZoom ?? tiles.maxZoom ?? 16,
        noWrap: true,
      }).addTo(map);
      // Fit the playable area to the window rather than using the source's
      // start position and zoom. Theirs is tuned to their own viewport and
      // leaves this one with dead space around a small map.
      //
      // Percentile bounds, not min/max: mapgenie ships stray prompt markers
      // (e.g. "Black Division") far outside the map, and one of those would
      // zoom the whole thing out to nothing.
      const pts = s.current.markers || [];
      if (pts.length > 20) {
        const pct = (arr, p) => arr[Math.floor((arr.length - 1) * p)];
        const lats = pts.map((m) => m.lat).sort((a, b) => a - b);
        const lngs = pts.map((m) => m.lng).sort((a, b) => a - b);
        map.fitBounds(
          L.latLngBounds(
            [pct(lats, 0.02), pct(lngs, 0.02)],
            [pct(lats, 0.98), pct(lngs, 0.98)],
          ),
          { padding: [10, 10] },
        );
      } else if (Number.isFinite(view?.lat) && Number.isFinite(view?.lng)) {
        map.setView([view.lat, view.lng], view.zoom ?? tiles.minZoom ?? 11);
      }
    } else if (base === 'svg' && mapConfig?.svgPath) {
      const bounds = mapConfig.bounds
        ? L.latLngBounds(mapConfig.bounds[0], mapConfig.bounds[1])
        : L.latLngBounds([0, 0], [1000, 1000]);
      loadSvg(mapConfig.svgPath).then((svg) => {
        if (cancelled || !mapRef.current) return;
        // Floors are named groups in one document, so switching is a
        // visibility toggle rather than a refetch.
        const wanted = activeFloor
          ? (mapConfig.floors || []).find((f) => f.name === activeFloor)?.svgLayer
          : mapConfig.svgLayer;
        if (wanted) {
          for (const g of svg.querySelectorAll(':scope > g[id]')) {
            g.style.display = g.id === wanted ? '' : 'none';
          }
        }
        svg.setAttribute('preserveAspectRatio', 'none');
        baseRef.current = L.svgOverlay(svg, bounds, { interactive: false }).addTo(map);
        map.fitBounds(bounds);
      }).catch((err) => {
        console.warn(`EFT map: could not load ${mapConfig.svgPath} — ${err.message}`);
      });
    }

    return () => { cancelled = true; };
  }, [base, tiles, view, mapConfig, activeFloor]);

  // --- markers ------------------------------------------------------------
  useEffect(() => {
    const layer = spriteRef.current;
    if (!layer) return;
    const byCat = new Map((categories || []).map((c) => [c.id, c]));
    const items = [];
    for (const m of markers || []) {
      // Callers that filter in map units hand over already-projected markers;
      // the raw source shape is the fallback.
      const point = toPoint ? toPoint(m) : [m.y ?? m.lat, m.x ?? m.lng];
      if (!point || point[0] == null || point[1] == null) continue;
      const cat = byCat.get(m.cat);
      items.push({
        marker: m,
        point,
        colour: cat?.color ? `#${String(cat.color).replace('#', '')}` : '#cdbb96',
        dim: !!found?.[m.id],
        pinned: !!pinned?.[m.id],
        // Super-highlighted: bright red, cyan outline, drawn over everything (Trey, 2026-11-29).
        hot: !!hot?.[m.id],
        // A search match: same size, cyan glow (Trey, 2026-11-27).
        glow: !!highlighted?.has(m.id) || !!hot?.[m.id],
        // The quest layer's number for this spot (its row in the My quests list).
        badge: badges?.get(m.id) ?? null,
        // The source decides pin vs place-name per category, with the one override we
        // make on top of it (BTR stops draw as their name) — see drawsPin.
        pin: drawsPin(cat),
        label: labelStyle(m, cat),
        // Only used past the detail zoom, where pins become dots + names.
        auto: autoLabel(m, cat),
        // A locked door draws as a key out in clear space with a leader back to the
        // door, instead of a pin sitting on top of it — see calloutStyle.
        callout: calloutStyle(m, cat, locks?.get(m.id)),
      });
    }
    layer.setScale(MARKER_SCALES[markerSize] ?? MARKER_SCALES.normal);
    layer.setDetailZoom(detailZoom);
    layer.setItems(items);
  }, [markers, categories, found, pinned, hot, highlighted, badges, locks, toPoint, markerSize, detailZoom]);

  // --- overlays -----------------------------------------------------------
  // Every overlay is positioned in lat/lng with a fixed pixel weight or
  // radius, so Leaflet reprojects them on zoom by itself. Nothing here is
  // zoom-dependent any more — the corridor band was the only thing that was.
  const drawOverlays = useCallback(() => {
    const layer = overlayLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;
    layer.clearLayers();

    for (const o of overlaysRef.current || []) {
      if (o.kind === 'polygon' && o.ring?.length >= 3) {
        layer.addLayer(L.polygon(o.ring, {
          color: o.color || '#e0c07a',
          weight: o.active ? 2 : 1,
          fillOpacity: o.fillOpacity ?? 0.12,
          dashArray: o.dashed ? '5,5' : undefined,
          interactive: false,
        }));
      } else if (o.kind === 'line' && o.points?.length >= 2) {
        // No corridor band. A route's radius used to be painted as a fat
        // translucent stroke along the line; at any real zoom an 80 m band is
        // wider than the screen, so it read as the whole map being one zone
        // (Trey, 2026-11-24 and again 2026-11-27: "it should just be known
        // that the whole layer is on so it should not show this"). The radius
        // still does its job — it is what `routeFilter` catches markers with.
        layer.addLayer(L.polyline(o.points, {
          color: o.color || '#e0c07a',
          weight: o.active ? 3 : 2,
          dashArray: o.dashed ? '6,6' : undefined,
          interactive: false,
        }));
      } else if (o.kind === 'vertex') {
        layer.addLayer(L.circleMarker(o.point, {
          radius: o.radius || 5,
          weight: 2,
          color: o.color || '#e0c07a',
          fillColor: o.fill || '#0d0d0b',
          fillOpacity: 1,
          interactive: false,
        }));
      } else if (o.kind === 'insert') {
        // The ghost point a drag on the line would create: hollow, dashed and
        // crossed, so it never looks like a waypoint that is already there.
        const at = o.point;
        layer.addLayer(L.circleMarker(at, {
          radius: 8,
          weight: 2,
          color: o.color || '#7cd65a',
          dashArray: '3,3',
          fillColor: '#0d0d0b',
          fillOpacity: 0.55,
          interactive: false,
        }));
        layer.addLayer(L.marker(at, {
          interactive: false,
          icon: L.divIcon({
            className: 'eft-map-insert',
            html: '+',
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          }),
        }));
      } else if (o.kind === 'pin') {
        layer.addLayer(L.circleMarker(o.point, {
          radius: 7,
          weight: 2,
          color: o.color || '#7a9a5c',
          fillColor: '#0d0d0b',
          fillOpacity: 0.8,
          interactive: false,
        }).bindTooltip(o.label || '', { permanent: true, direction: 'right' }));
      } else if (o.kind === 'label' && o.point) {
        layer.addLayer(L.marker(o.point, {
          interactive: false,
          icon: L.divIcon({ className: 'eft-map-label', html: o.label || '', iconSize: null }),
        }));
      }
    }
  }, []);

  useEffect(() => {
    overlaysRef.current = overlays;
    drawOverlays();
  }, [overlays, drawOverlays]);

  // --- the draft waypoint -------------------------------------------------
  // Deliberately NOT an overlay. Overlays are non-interactive and get cleared
  // and rebuilt on every zoom, which would drop a marker mid-drag. This is one
  // real Leaflet marker with its own lifecycle, so `draggable` actually works
  // and the position is exact to wherever it is let go — the tighter you zoom,
  // the finer the latlng you get, with no snapping of any kind.
  // A new waypoint has no position until the first map click (lat === null).
  const draftPlaced = draftWaypoint?.lat != null;
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return undefined;
    if (!draftPlaced) return undefined;

    const marker = L.marker([draftWaypoint.lat, draftWaypoint.lng], {
      draggable: true,
      autoPan: true,
      zIndexOffset: 1000,
      icon: L.divIcon({ className: 'eft-wp-draft', html: '<span></span>', iconSize: [18, 18], iconAnchor: [9, 9] }),
    }).addTo(map);

    marker.on('drag', (e) => {
      const { lat, lng } = e.target.getLatLng();
      s.current.onDraftMove?.({ lat, lng }, { live: true });
    });
    marker.on('dragend', (e) => {
      const { lat, lng } = e.target.getLatLng();
      s.current.onDraftMove?.({ lat, lng }, { live: false });
    });

    draftRef.current = marker;
    return () => { map.removeLayer(marker); draftRef.current = null; };
    // Only the draft appearing or disappearing rebuilds it. Position updates
    // while dragging must not, or the marker is torn out from under the cursor.
  }, [draftPlaced]); // eslint-disable-line react-hooks/exhaustive-deps

  // Moving the draft from outside (a click elsewhere on the map) still has to move
  // the marker, but never while the user is the one dragging it.
  useEffect(() => {
    const marker = draftRef.current;
    if (!marker || !draftPlaced || marker.dragging?.moving?.()) return;
    const at = marker.getLatLng();
    if (Math.abs(at.lat - draftWaypoint.lat) < 1e-12 && Math.abs(at.lng - draftWaypoint.lng) < 1e-12) return;
    marker.setLatLng([draftWaypoint.lat, draftWaypoint.lng]);
  }, [draftWaypoint]);

  useEffect(() => {
    if (hostRef.current) hostRef.current.style.cursor = cursor || '';
  }, [cursor]);

  return (
    <div className="eft-map-host">
      <div ref={hostRef} className="eft-map-canvas" />
      <div ref={tipRef} className="eft-map-tip" />
    </div>
  );
}
