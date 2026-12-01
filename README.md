# Historical Photo Time Machine — San Francisco, Menlo Park & Santa Cruz Atlas

An interactive Google Maps historical photo & postcard explorer combining five archival collections:

1. **OpenSFHistory — Western Neighborhoods Project** ([opensfhistory.org](https://www.opensfhistory.org/)) — **47,880** geolocated photographs across **7,894** locations (out of ~53,647 cataloged photos), displaying watermarked web copies with full `OpenSFHistory / <id>` citations and links back to each Display page
2. **Menlo Park Historical Photo Archive** ([Google Photos Album](https://photos.app.goo.gl/jRkKPneBYiDHSSpYA)) — **518** geolocated photos (out of 606 total)
3. **Santa Cruz Public Libraries — Photograph Collection** ([Google Photos Album](https://photos.app.goo.gl/XmBhLr6D7ck8fCUu6)) — **2,137** geolocated photos (out of 2,163 total), each containing a structured JSON metadata blob in the Google Photos `"info"` field
4. **Santa Cruz Public Libraries — Postcard Collection** ([Google Photos Album](https://photos.app.goo.gl/KVwZhnmEhSdExCZWA)) — **1,175** geolocated postcards (out of 1,188 total), each containing a structured JSON metadata blob in the Google Photos `"info"` field
5. **Santa Cruz Public Libraries — Snapshot Stories** ([Google Photos Album](https://photos.app.goo.gl/v3rfeFu2gwqxNFVb7)) — **298** geolocated snapshots (out of 307 total), each containing a structured JSON metadata blob in the Google Photos `"info"` field

- **Live Website:** https://kevinrose42.github.io/timemachine/
- **Combined Dataset:** **52,008** geolocated items across **9,060** unique GPS coordinate locations

## Features

- **Multi-Collection Switcher:** Toggle between **All Albums (52,008)**, **OpenSFHistory (47,880)**, **Menlo Park (518)**, **SCPL Photos (2,137)**, **SCPL Postcards (1,175)**, and **SCPL Snapshots (298)** in the header with automatic map fly-to transitions.
- **60 FPS Viewport-Culled Spatial Clustering:** Automatically aggregates dense regions into interactive numbered cluster bubbles when zoomed out, seamlessly transitioning to individual teardrop pins (with golden-angle spiral offsets or grouped landmark pins) as you zoom in.
- **Full Archival Metadata & Attribution:**
  - OpenSFHistory records include title, date, full description, `OpenSFHistory / <id>` citation, Western Neighborhoods Project / Private Collector attribution, and direct links to each item's official OpenSFHistory page and watermarked copy.
  - Santa Cruz records parse the structured JSON metadata blob in Google Photos (`tags`, `subjects`, confidence & reasoning notes, dimensions, catalog links, and raw JSON viewer).
- **Past-in-Present Street View Comparisons:** Interactive opacity & split-wipe slider for aligned landmarks.
- **Automated Syncs:**
  - `.github/workflows/sync-album.yml` runs `python3 scripts/extract_album.py` daily at `09:00 UTC` and deploys GitHub Pages.
  - `.github/workflows/sync-opensfhistory.yml` runs `python3 scripts/fetch_opensfhistory.py --format js` weekly on Mondays at `10:00 UTC` (incrementally reusing cached metadata so only newly added photos are queried).

## Refreshing Data Locally

```sh
python3 scripts/extract_album.py                     # Refresh Google Photos albums
python3 scripts/fetch_opensfhistory.py --format js   # Incrementally refresh OpenSFHistory
```
