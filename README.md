# Historical Photo Time Machine — Global Archival Photo Atlas

An interactive Google Maps historical photograph & postcard explorer uniting **203,848 geolocated archival items across 10 open historical collections**:

1. **OpenSFHistory — Western Neighborhoods Project** ([opensfhistory.org](https://www.opensfhistory.org/)) — **47,880** geolocated San Francisco photographs across **7,894** locations
2. **OldSF — San Francisco Public Library** ([oldsf.org](https://www.oldsf.org/)) — **13,162** geolocated San Francisco photographs across **2,131** locations (1850–2000)
3. **OldNYC — New York Public Library Milstein Collection** ([oldnyc.org](https://www.oldnyc.org/)) — **49,101** geolocated New York City photographs across **9,007** locations
4. **OldTO — City of Toronto Archives** ([oldto.org](https://www.oldto.org/)) — **33,212** geolocated Toronto photographs across **5,267** locations
5. **OldAMS — Stadsarchief Amsterdam** ([Beeldbank Amsterdam](https://archief.amsterdam/beeldbank/) via [oldams-nl/oldams](https://github.com/oldams-nl/oldams)) — **38,568** geolocated Amsterdam photographs across **13,460** locations (1828–1999)
6. **Yesterdays.today** ([yesterdays.today](https://yesterdays.today/)) — **17,797** community-georeferenced historical photographs across **17,781** locations (Richmond & Charlottesville VA, Inland Empire CA, and partner archives)
7. **Menlo Park Historical Photo Archive** ([Google Photos Album](https://photos.app.goo.gl/jRkKPneBYiDHSSpYA)) — **518** geolocated photos
8. **Santa Cruz Public Libraries — Photograph Collection** ([Google Photos Album](https://photos.app.goo.gl/XmBhLr6D7ck8fCUu6)) — **2,137** geolocated photos with structured archival JSON metadata
9. **Santa Cruz Public Libraries — Postcard Collection** ([Google Photos Album](https://photos.app.goo.gl/KVwZhnmEhSdExCZWA)) — **1,175** geolocated postcards
10. **Santa Cruz Public Libraries — Snapshot Stories** ([Google Photos Album](https://photos.app.goo.gl/v3rfeFu2gwqxNFVb7)) — **298** geolocated snapshots

- **Live Website:** https://kevinrose42.github.io/timemachine/
- **Combined Dataset:** **203,848** geolocated items across **~56,700** unique GPS locations

## Features

- **10-Archive Collection Switcher & City Quick-Jumps:** Filter by any individual archive via the header dropdown or jump directly to SF, Menlo Park, Santa Cruz, NYC, Toronto, Richmond, Inland Empire, Amsterdam, or Ireland in one click.
- **60 FPS Viewport-Culled Web Mercator Clustering:** Scales effortlessly past 200,000 photos with progressive async loading, lazy full-text search indexing, and instant drill-down from global clusters to individual historical pins.
- **Full Archival Attribution & Direct Catalog Links:** Every photo retains its source archive's title, date, notes, identifier, publisher, rights notice, and clickable links back to the official institutional record and original scan.
- **Past-in-Present Street View Comparisons:** Interactive opacity & split-wipe slider across 116 aligned historical landmarks.
- **Automated Sync Workflows:**
  - `.github/workflows/sync-album.yml` refreshes Google Photos albums daily.
  - `.github/workflows/sync-opensfhistory.yml` incrementally refreshes OpenSFHistory weekly.
  - `.github/workflows/sync-archives.yml` refreshes `data/archives/` (`oldsf`, `oldnyc`, `oldto`, `oldams`, `yesterdays`) monthly.

## Refreshing Data Locally

```sh
python3 scripts/extract_album.py                     # Refresh Google Photos albums
python3 scripts/fetch_opensfhistory.py --format js   # Incrementally refresh OpenSFHistory
python3 scripts/fetch_archives.py                    # Refresh OldSF, OldNYC, OldTO, OldAMS & Yesterdays
```
