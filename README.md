# Irish Inland Waterways — Concept System Map

An IWAI concept draft map of Ireland's inland navigations.

**Not for navigation.** For navigation charts, see the IWAI Charts Special Interest Group.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page, styles, legend, notes, and the main map data (canals, Shannon, towns, status) |
| `north.js` | Northern waterways: lakes, river, locks, bridges |
| `places.js` | Harbours and other places |
| `navs.js` | Boyne, Corrib, Ulster Canal, Lower Bann |
| `terrain.js`, `hill.webp` | Background terrain |
| `filter.js` | Navigation and legend tick boxes |

## Hosting

The map is a static site with no build step. Serve all the files from one folder.
Leaflet 1.9.4 is loaded from cdnjs.

To embed it in another page:

```html
<iframe src="MAP_ADDRESS" title="Irish Inland Waterways map" style="width:100%;height:80vh;border:0"></iframe>
```

## Status

Draft. Top navigational issues: data pending.

## Data and credits

Map data © OpenStreetMap contributors (ODbL). Terrain: AWS Terrain Tiles.

This repository is the master copy of the map.
