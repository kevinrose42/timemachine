/**
 * Historical Photo Time Machine — San Francisco, Menlo Park & Santa Cruz Photo Atlas
 * Interactive Map, Multi-Album Filter, Spatial Clustering & Archival Metadata Viewer
 */

(async function () {
  'use strict';

  const DATA_BASE = (window.TIMEMACHINE_DATA_BASE || 'https://kevinrose42.github.io/historic-photo-data/').replace(
    /\/?$/,
    '/'
  );
  const dataUrl = (path) =>
    /^https?:\/\//i.test(path) ? path : `${DATA_BASE}${String(path).replace(/^\/+/, '')}`;

  const [fetchedDataset, fetchedSfDataset, fetchedAlignments] = await Promise.all([
    window.ALBUM_DATA
      ? Promise.resolve(window.ALBUM_DATA)
      : fetch(dataUrl('data/photos.json'))
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
    window.OPENSFHISTORY_DATA
      ? Promise.resolve(window.OPENSFHISTORY_DATA)
      : fetch(dataUrl('data/opensfhistory.json'))
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
    window.STREETVIEW_ALIGNMENTS
      ? Promise.resolve(window.STREETVIEW_ALIGNMENTS)
      : fetch(dataUrl('data/alignments.json'))
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
  ]);

  const dataset = fetchedDataset || { photos: [], locations: [], albums: [] };
  const sfDataset = fetchedSfDataset || null;
  const alignmentsData = fetchedAlignments || null;
  const allPhotos = (dataset.photos || []).slice();
  const albumBySlug = new Map((dataset.albums || []).map((a) => [a.slug, a]));
  const externalArchiveMeta = new Map();

  const GOLDEN_ANGLE = 2.399963229728653;
  const DEG_TO_RAD = Math.PI / 180;

  const loadedArchiveSlugs = new Set();

  const EXTERNAL_ARCHIVE_SLUGS = new Set([
    'pastvu',
    'opensfhistory',
    'oldsf',
    'oldphilly',
    'photogrammar',
    'oldnyc',
    'oldto',
    'digitalcommonwealth',
    'yesterdays',
    'curatescape',
    'smapshot',
    'fortepan',
    'oldams',
    'dimu',
    'ajapaik',
    'europeana',
    'kypbristol',
    'kypwest',
    'layersoflondon',
    'stockholmskallan',
    'ourtownstories',
    'saintmaur',
    'hautsdeseine',
    'fondspochard',
    'albertkahn',
    'portadelaide',
    'archivalidaho',
    'habshaer',
    'loccommons',
    'germanarchives',
    'imaginerio',
    'smvk',
    'slvcua',
    'oldperth',
    'ecan',
    'floridaaerials',
    'retrolens',
    'natlibnz',
    'geographhistoric',
    'montrealaerials',
    'romaniapostcards',
    'gaaerials',
    'rcenetherlands',
    'cuboulder',
    'veriamacedonia',
    'naraarchives',
    'seattlearchives',
    'nliireland',
    'danmarkluftfoto',
    'akonpostcards',
    'helsinkimuseum',
    'athensmuseum',
    'swedenheritage',
    'saaerials',
    'ontarioair',
    'quabbin',
    'kyotopostcards',
    'dijonpostcards',
    'tasmaniaaerials',
    'francemh',
    'aomoriarchive',
    'huntsvilleal',
    'slqqueensland',
    'maineaerials',
    'tichnorpostcards',
    'basqueaerials',
    'brucksohn',
    'tekniskamuseet',
    'ndaerials',
    'delawareaerials',
    'canterburyflood',
    'fairfaxaerials',
    'wishoreline',
    'fergussonindia',
    'montanaaerials',
    'southlandnz',
    'guilfordaerials',
    'wisconsin1930s',
    'laccanada',
    'hawaiiaerials',
    'nationaalarchief',
    'loudounaerials',
    'arkansasaerials',
    'alaskaahap',
    'connecticutaerials',
    'oregonaerials',
    'dakotamnaerials',
    'floridamemory',
    'anmmaustralia',
    'bulgariaarchives',
    'quedenfeldt',
    'umbriaaerials',
    'oaklandmiaerials',
    'annearundelaerials',
    'montgomerymdaerials',
    'pinellasaerials',
    'henricoaerials',
    'oregonprdaerials',
    'browncountywi',
    'swfwmdaerials',
    'santaclara1995',
    'nlwwales',
    'fondstrutat',
    'kansasaerials',
    'idahoaerials',
    'montana1990s',
    'raleighnc',
    'mississaugaaerials',
    'stlouismn1939',
    'washingtonaerials',
    'carvermnaerials',
    'uvaalbemarle',
    'willcountyil',
    'slnsw',
    'orleansarchives',
    'lavalquebec',
    'trondheimarchives',
    'catalunyadigital',
    'uknationalarchives',
    'hastingsontario',
    'nasjonalbibno',
    'linzamrhein',
    'banqquebec',
    'alkmaararchief',
    'uwlibraries',
    'maineolibrary',
    'baltimoreaerials',
    'austinaerials',
    'buncombeaerials',
    'yukonaerials',
    'sonomaaerials',
    'whaifinder',
    'miamidadeaerials',
    'isgsillinois',
    'thurstonaerials',
    'elpasoaerials',
    'rockcountywi',
    'deserontoarchives',
    'bramptonaerials',
    'landesarchivbw',
    'texastsla',
    'niagaraaerials',
    'paolomonti',
    'victoriabc',
    'cornelllibrary',
    'bopnzaerials',
    'ontariony',
    'leonflaerials',
    'nconemapaerials',
    'iowaaerials',
    'walloniaaerials',
    'montgomeryhp',
    'greenvillesc',
    'lincolnne',
    'brazostx',
    'jeffersonla',
    'qhrqueensland',
    'chartrespostcards',
    'rigisri',
    'taipeiaerials',
    'nashvilletn',
    'capetownaerials',
    'marlboroughnz',
    'puertoricoaerials',
    'qldstatearchives',
    'naumannpostcards',
    'eastridinguk',
    'waterarchives',
    'ignfrance',
    'spainpnoa',
    'swisstopo46',
    'cataloniaicgc',
    'kingcowa',
    'njcoastal20',
    'pasdapa',
    'boulderco',
    'hillsb38',
    'powerhouseau',
    'warsawaerials',
    'helsinkiaerials',
    'berlin1928',
    'czechia1950s',
    'tuscany1954',
    'luxembourg67',
    'ohiolakeerie',
    'saopaulo2004',
    'lombardy1954',
    'italypostcards',
    'vorarlbergaerials',
    'nrwaerials',
    'emiliaaerials',
    'ottawaaerials',
    'bogotaaerials',
    'bavariaaerials',
    'vermontaerials',
    'nysgisaerials',
    'francepostcards',
    'belgiumpostcards',
    'gsijapanaerials',
    'viennaaerials',
    'sydney1943',
    'portugal1995',
    'torontoaerials',
    'southtyrolaerials',
    'minnesotaaerials',
    'virginia2002',
    'ukpostcards',
    'bnfgallica',
    'coronaatlas',
    'cyprusaerials',
    'sloveniaaerials',
    'taiwancorona',
    'lazioaerials',
    'navarraaerials',
    'balearicsaerials',
    'portlandaerials',
    'germanypostcards',
    'slsaustralia',
    'leodis',
    'britainfromabove',
    'tuckdbpostcards',
    'whatwashere',
    'kypworcester',
    'hongkongaerials',
    'flandersortho',
    'brandenburg1953',
    'polandgeoportal',
    'massgis',
    'cantabriaaerials',
    'alsaceaerials',
    'dcgisaerials',
    'murciaaerials',
    'brnoaerials',
    'lancashireaerials',
    'taiwanaerials',
    'burnabyaerials',
    'puglia1997',
    'uruguay1966',
    'bwaerials',
    'cuzkczechia',
    'sandiegoaerials',
    'aucklandaerials',
    'estoniaaerials',
    'maricopaaerials',
    'durbanaerials',
    'adelaidearchives',
    'craigaura',
    'frenchantilles',
    'bermudaaerials',
    'sjplarbuckle',
    'sjplpostcards',
    'bancrofteqf1906',
    'bancroftpostcards',
    'uscchs',
    'leowehrli',
    'timeatlaspostcards',
    'lyongadagne',
    'schwarzenbach',
    'mittelholzer',
    'kitlv',
    'matson',
    'nacpoland',
    'tropenmuseum',
    'margolies',
    'utrechtsarchief',
    'mppfrance',
    'bundesarchiv',
    'ethfriedli',
  ]);

  const ARCHIVE_OPTIONS_META = {
    all: { label: 'All Archives', view: [22.0, 5.0, 2] },
    pastvu: { label: 'PastVu — 27 World Historical Cities', badge: 'PVU', view: [48.8566, 2.3522, 5] },
    opensfhistory: { label: 'OpenSFHistory — San Francisco', badge: 'SF', view: [37.768, -122.435, 12] },
    oldsf: { label: 'OldSF — SF Public Library', badge: 'SFPL', view: [37.768, -122.435, 12] },
    'menlo-park': { label: 'Menlo Park Historical Archive', badge: 'MP', view: [37.4529, -122.1842, 15] },
    'santa-cruz': { label: 'SCPL — Santa Cruz Photos', badge: 'SCPL', view: [37.015, -122.055, 11] },
    'scpl-postcards': { label: 'SCPL — Santa Cruz Postcards', badge: 'POSTCARD', view: [37.015, -122.055, 11] },
    'scpl-snapshots': { label: 'SCPL — Santa Cruz Snapshots', badge: 'SNAPSHOT', view: [37.015, -122.055, 11] },
    oldphilly: { label: 'OldPhilly — Philadelphia City Archives', badge: 'PHL', view: [39.9526, -75.1652, 12] },
    floridaaerials: { label: 'Florida Historic Aerials — UFDC / GeoPlan (1937–1985)', badge: 'FL', view: [27.95, -82.45, 7] },
    photogrammar: { label: 'Photogrammar — US FSA/OWI (1935–1944)', badge: 'FSA', view: [39.5, -98.35, 4] },
    oldnyc: { label: 'OldNYC — New York Public Library', badge: 'NYC', view: [40.7306, -73.9866, 12] },
    oldto: { label: 'OldTO — City of Toronto Archives', badge: 'TO', view: [43.6532, -79.3832, 12] },
    digitalcommonwealth: { label: 'Digital Commonwealth — Boston & Massachusetts', badge: 'BOS', view: [42.3555, -71.0655, 11] },
    yesterdays: { label: 'Yesterdays — VA & Inland Empire', badge: 'YEST', view: [37.5407, -77.4360, 12] },
    habshaer: { label: 'HABS / HAER / HALS — Historic America Survey', badge: 'HABS', view: [39.5, -98.35, 4] },
    montrealaerials: { label: 'Ville de Montréal — Historical Aerials (1930–2004)', badge: 'MTL', view: [45.5088, -73.5878, 11] },
    cuboulder: { label: 'CU Boulder — Colorado Historic Air Photos (1936–1950s)', badge: 'CO', view: [39.15, -104.8, 7] },
    naraarchives: { label: 'U.S. National Archives (NARA) & EPA DOCUMERICA', badge: 'NARA', view: [39.5, -98.35, 4] },
    seattlearchives: { label: 'Seattle Municipal Archives — Historic Seattle (1900–2004)', badge: 'SEA', view: [47.6062, -122.3321, 12] },
    loccommons: { label: 'Library of Congress — World Views, Photochroms & Color', badge: 'LOC', view: [38.0, 12.0, 3] },
    germanarchives: { label: 'Bundesarchiv & Deutsche Fotothek — Germany', badge: 'DE', view: [51.5, 11.8, 6] },
    curatescape: { label: 'Curatescape — 15 Historic Cities', badge: 'CITY', view: [38.9072, -77.0369, 5] },
    smapshot: { label: 'sMapshot — Switzerland & Central Europe', badge: 'ALPS', view: [46.8182, 8.2275, 8] },
    danmarkluftfoto: { label: 'Royal Danish Library — Danmark set fra luften (1890–1945)', badge: 'DK', view: [56.15, 10.6, 7] },
    fortepan: { label: 'Fortepan — Budapest & Hungary', badge: 'HU', view: [47.4979, 19.0402, 12] },
    dimu: { label: 'DigitaltMuseum — Norway Historical Photos', badge: 'NO', view: [60.8, 9.8, 6] },
    oldams: { label: 'OldAMS — Stadsarchief Amsterdam', badge: 'AMS', view: [52.3676, 4.9041, 13] },
    akonpostcards: { label: 'Austrian National Library — AKON Historic Postcards (1827–1925)', badge: 'AT', view: [47.55, 14.5, 6] },
    ajapaik: { label: 'Ajapaik — Estonia, Finland & Baltics', badge: 'EE', view: [59.437, 24.7536, 6] },
    europeana: { label: 'Europeana — Open European Heritage', badge: 'EU', view: [47.2, 14.5, 5] },
    rcenetherlands: { label: 'Netherlands Heritage — RCE Monuments Archive (1860–2004)', badge: 'NL', view: [52.15, 5.29, 8] },
    geographhistoric: { label: 'Geograph Britain & Ireland — Vintage Street Archive (1900–1989)', badge: 'GBI', view: [54.4, -2.8, 6] },
    kypbristol: { label: 'Know Your Place — Bristol Historic Archives', badge: 'BRS', view: [51.4545, -2.5879, 13] },
    kypwest: { label: 'Know Your Place — West of England Historic Archives', badge: 'KYPW', view: [51.3811, -2.359, 9] },
    hautsdeseine: { label: 'Hauts-de-Seine — Greater Paris Vintage Postcards', badge: 'HDS', view: [48.842, 2.248, 12] },
    layersoflondon: { label: 'Layers of London — Greater London Archive', badge: 'LON', view: [51.5099, -0.1181, 12] },
    stockholmskallan: { label: 'Stockholmskällan — Stockholm City Museum', badge: 'STO', view: [59.3293, 18.0686, 12] },
    helsinkimuseum: { label: 'Helsinki City Museum — Historic Helsinki (1860s–2004)', badge: 'HEL', view: [60.1699, 24.9384, 12] },
    romaniapostcards: { label: 'Romania National Heritage — Vintage Postcards (INP)', badge: 'RO', view: [45.94, 24.97, 7] },
    veriamacedonia: { label: 'Veria Public Library — Northern Greece & Macedonia', badge: 'GR', view: [40.45, 21.85, 8] },
    athensmuseum: { label: 'Athens City Museum — Historic Athens & Attica (1958–1970)', badge: 'ATH', view: [37.9838, 23.7275, 12] },
    swedenheritage: { label: 'Swedish National Heritage Board — Riksantikvarieämbetet (1860–2004)', badge: 'RAA', view: [59.8, 15.6, 5] },
    ourtownstories: { label: 'Our Town Stories — Edinburgh City Libraries', badge: 'EDI', view: [55.9533, -3.1883, 13] },
    nliireland: { label: 'National Library of Ireland — Historic Ireland (1860–1985)', badge: 'IE', view: [53.35, -7.8, 7] },
    saintmaur: { label: 'Saint-Maur-des-Fossés — Greater Paris Postcards', badge: 'IDF', view: [48.7995, 2.4935, 13] },
    fondspochard: { label: 'Fonds Pochard — Stereoscopic Glass Plates (France)', badge: 'FR', view: [47.2, 2.2, 6] },
    albertkahn: { label: 'Archives de la Planète — Musée Albert-Kahn', badge: 'AKM', view: [36.0, 18.0, 3] },
    portadelaide: { label: 'Port Adelaide Enfield (South Australia)', badge: 'ADL', view: [-34.8436, 138.5066, 13] },
    archivalidaho: { label: 'Archival Idaho — University of Idaho Library', badge: 'ID', view: [45.4, -114.8, 6] },
    imaginerio: { label: 'imagineRio — Rio de Janeiro', badge: 'RIO', view: [-22.9122, -43.1800, 13] },
    smvk: { label: 'K-samsök — World Culture Museums (Sweden & Asia)', badge: 'SMVK', view: [39.92, 116.39, 4] },
    gaaerials: { label: 'Geoscience Australia — Historical Aerials (1928–1945)', badge: 'AU', view: [-26.5, 134.5, 4] },
    retrolens: { label: 'Retrolens New Zealand — LINZ Historic Aerials (1936–1949)', badge: 'RLNZ', view: [-41.3, 173.2, 6] },
    natlibnz: { label: 'National Library of New Zealand — Alexander Turnbull Library', badge: 'NLNZ', view: [-41.2, 174.0, 6] },
    slvcua: { label: 'State Library Victoria — Melbourne & Victoria', badge: 'MEL', view: [-37.8136, 144.9631, 12] },
    oldperth: { label: 'OldPerth — State Library of Western Australia', badge: 'PER', view: [-31.9523, 115.8613, 13] },
    ecan: { label: 'Canterbury Maps — New Zealand Oblique Archive', badge: 'NZ', view: [-43.5321, 172.6362, 9] },
    saaerials: { label: 'South Australia Historical Aerial Photography (1948–1969)', badge: 'SA', view: [-34.6, 138.6, 6] },
    ontarioair: { label: 'Western University Libraries — Southern Ontario Air Photos (1922–1974)', badge: 'ON', view: [42.9849, -81.2453, 11] },
    quabbin: { label: 'Quabbin Reservoir & Ware River Drowned Towns (1927–1950)', badge: 'QBN', view: [42.39, -72.25, 10] },
    kyotopostcards: { label: 'Kyoto University — Vintage Postcards of Japan (1900s–1930s)', badge: 'JP', view: [36.2, 137.8, 5] },
    dijonpostcards: { label: 'Archives Municipales de Dijon — Burgundy Postcards (1900–1940s)', badge: 'DIJ', view: [47.322, 5.0415, 13] },
    tasmaniaaerials: { label: 'Land Tasmania — Historical Aerial Photography (1940–1979)', badge: 'TAS', view: [-42.05, 146.6, 7] },
    francemh: { label: 'France Ministère de la Culture — Monuments Historiques (1851–1914)', badge: 'MH', view: [46.7, 2.4, 6] },
    aomoriarchive: { label: 'Aomori Prefectural History Digital Archive — Northern Japan', badge: 'AOM', view: [40.82, 140.74, 9] },
    huntsvilleal: { label: 'City of Huntsville — Historic Huntsville & Urban Renewal (1860s–2004)', badge: 'HSV', view: [34.7304, -86.5861, 13] },
    slqqueensland: { label: 'State Library of Queensland — Historic Queensland & Brisbane (1860s–2004)', badge: 'QLD', view: [-24.5, 149.0, 5] },
    maineaerials: { label: 'Maine Geological Survey — Historic Aerial Photography (1938–1979)', badge: 'ME', view: [45.25, -69.15, 7] },
    tichnorpostcards: { label: 'Boston Public Library — Tichnor Brothers Postcards (1930–1945)', badge: 'TICH', view: [39.5, -96.0, 4] },
    basqueaerials: { label: 'Basque Country (geoEuskadi) — Fototeca Digital Aerials (1942–2004)', badge: 'EUS', view: [43.05, -2.62, 9] },
    brucksohn: { label: 'Brück & Sohn Kunstverlag — Central Europe Postcards (1897–1989)', badge: 'B&S', view: [51.1, 13.45, 7] },
    tekniskamuseet: { label: 'Tekniska museet — Swedish Science & Industry Archive (1870s–2004)', badge: 'TEK', view: [59.33, 16.5, 5] },
    ndaerials: { label: 'North Dakota GIS Hub — USDA Historic Aerials (1957–1962)', badge: 'ND', view: [47.55, -100.45, 7] },
    delawareaerials: { label: 'Delaware FirstMap — USDA Historic Aerials (1937–1968)', badge: 'DE', view: [39.15, -75.48, 9] },
    canterburyflood: { label: 'Environment Canterbury — Historic Flood & River Aerials (1940s–2004)', badge: 'ECFL', view: [-43.65, 171.9, 8] },
    fairfaxaerials: { label: 'Fairfax County GIS — Historic Aerial Photography (1937–2004)', badge: 'FFX', view: [38.84, -77.27, 10] },
    wishoreline: { label: 'Wisconsin Great Lakes Oblique Shoreline Photos (1976 & 1978)', badge: 'WI', view: [44.95, -89.2, 7] },
    fergussonindia: { label: 'Boston Public Library — Fergusson Indian Architecture (1850s–1880s)', badge: 'IND', view: [21.5, 78.5, 5] },
    montanaaerials: { label: 'Montana DNRC — Water Resources Survey Aerials (1940s–1960s)', badge: 'MT', view: [46.85, -110.35, 6] },
    southlandnz: { label: 'Environment Southland — Historic Aerial Photography (1964–2004)', badge: 'SLNZ', view: [-46.0, 168.1, 8] },
    guilfordaerials: { label: 'Guilford County GIS — Historic Aerial Photography (1937–2002)', badge: 'GNC', view: [36.07, -79.79, 10] },
    wisconsin1930s: { label: 'Wisconsin DNR / SCO — 1937–1941 Historic Aerials (WHAIFinder)', badge: 'WI37', view: [44.5, -89.8, 7] },
    laccanada: { label: 'Library and Archives Canada — Historic Documentary Archive (1850–2004)', badge: 'LAC', view: [48.5, -86.0, 4] },
    hawaiiaerials: { label: 'State of Hawaii GIS — Historic Aerial Photography (1950–2000)', badge: 'HI', view: [20.65, -157.3, 7] },
    nationaalarchief: { label: 'Nationaal Archief (Netherlands) — Historic Documentary Archive (1860s–2004)', badge: 'NLNA', view: [52.15, 5.25, 7] },
    loudounaerials: { label: 'Loudoun County, Virginia (LOGIS) — Historic Aerial Photography (1937–2004)', badge: 'LDN', view: [39.09, -77.64, 10] },
    arkansasaerials: { label: 'Arkansas GIS Office — Statewide Historic Aerial Photography (1980–2001)', badge: 'AR', view: [34.75, -92.30, 7] },
    alaskaahap: { label: 'USDA NRCS — Alaska High Altitude Photography (AHAP, 1977–1986)', badge: 'AK', view: [64.2, -150.0, 4] },
    connecticutaerials: { label: 'Connecticut ECO / UConn MAGIC — Statewide Historic Aerials (1934–2004)', badge: 'CT', view: [41.60, -72.70, 8] },
    oregonaerials: { label: 'Oregon Explorer (OSU / Oregon GEO) — Statewide Historic Aerials (1995–2000)', badge: 'OR', view: [44.0, -120.55, 6] },
    dakotamnaerials: { label: 'Dakota County, Minnesota — Historic Aerial Photography (1927–1974)', badge: 'DKMN', view: [44.71, -93.07, 10] },
    floridamemory: { label: 'State Archives of Florida — Florida Photographic Collection (1860–2004)', badge: 'FLM', view: [28.2, -82.0, 6] },
    anmmaustralia: { label: 'Australian National Maritime Museum — Historic Harbour & Maritime Archive (1865–1955)', badge: 'ANMM', view: [-33.855, 151.215, 12] },
    bulgariaarchives: { label: 'Bulgarian Archives State Agency (BASA) — Historic Balkans Photography (1880–1974)', badge: 'BASA', view: [42.70, 25.20, 7] },
    quedenfeldt: { label: 'ULB Düsseldorf — Erwin Quedenfeldt Historic Rhineland Photography (1909–1915)', badge: 'ULBD', view: [51.25, 6.75, 8] },
    umbriaaerials: { label: 'Regione Umbria — Historic Italian Orthophoto Archive (1954–2000)', badge: 'UMB', view: [42.98, 12.45, 9] },
    oaklandmiaerials: { label: 'Oakland County GIS — Detroit North Metro Historic Aerials (1940–2002)', badge: 'OAK', view: [42.66, -83.38, 10] },
    annearundelaerials: { label: 'Anne Arundel County GIS — Annapolis & Chesapeake Bay Historic Aerials (1952–2002)', badge: 'AAMD', view: [38.98, -76.56, 10] },
    montgomerymdaerials: { label: 'Montgomery County GIS — Bethesda, Rockville & DC Suburbs Historic Aerials (1951–2004)', badge: 'MCMD', view: [39.12, -77.20, 10] },
    pinellasaerials: { label: 'Pinellas County GIS — St. Petersburg & Clearwater Historic Aerials (1980–2004)', badge: 'PIN', view: [27.88, -82.73, 10] },
    henricoaerials: { label: 'Henrico County GIS — Greater Richmond Historic Aerials (1998–2003)', badge: 'HEN', view: [37.55, -77.40, 11] },
    oregonprdaerials: { label: 'Oregon Parks & Recreation — Columbia Gorge & Coast Historic Aerials (1935–1984)', badge: 'OPRD', view: [45.05, -123.15, 7] },
    browncountywi: { label: 'Brown County GIS — Green Bay & Fox Valley Historic Aerials (1948–2000)', badge: 'GBWI', view: [44.48, -88.00, 10] },
    swfwmdaerials: { label: 'Southwest Florida Water Mgmt. District — Historic Regional Aerials (1970s–1984)', badge: 'SWFL', view: [28.05, -82.05, 8] },
    santaclara1995: { label: 'Santa Clara County GIS — Silicon Valley 1995 Historic Orthophotos', badge: 'SV95', view: [37.25, -121.85, 10] },
    nlwwales: { label: 'National Library of Wales — Historic Wales Photography (1868–2004)', badge: 'NLW', view: [52.40, -3.75, 7] },
    fondstrutat: { label: 'Bibliothèque de Toulouse — Fonds Eugène Trutat Glass Plates (1858–1910)', badge: 'TRUT', view: [43.55, 1.55, 7] },
    kansasaerials: { label: 'Kansas GIS (DASC / KGS) — Statewide Historic Aerials (1985–2004)', badge: 'KS', view: [38.50, -98.35, 7] },
    idahoaerials: { label: 'University of Idaho (INSIDE Idaho) — Statewide Historic Aerials (1938–2004)', badge: 'ID', view: [44.50, -114.50, 6] },
    montana1990s: { label: 'Montana State Library — 1990s Statewide Orthophoto Quads (DOQQ)', badge: 'MT90', view: [46.90, -109.70, 6] },
    raleighnc: { label: 'City of Raleigh / Wake County GIS — Research Triangle Historic Aerials (1981–2004)', badge: 'RAL', view: [35.79, -78.64, 10] },
    mississaugaaerials: { label: 'City of Mississauga — Historic Aerial Photography (1954–2003)', badge: 'MISS', view: [43.59, -79.64, 11] },
    stlouismn1939: { label: 'St. Louis County, Minnesota — 1939 Duluth & Iron Range Historic Aerials', badge: 'DUL', view: [47.55, -92.45, 8] },
    washingtonaerials: { label: 'Washington State Geospatial Portal (WaTech) — Historic Aerials (2002–2004)', badge: 'WA', view: [47.45, -120.70, 7] },
    carvermnaerials: { label: 'Carver County GIS — Twin Cities West Historic Aerials (1937–2002)', badge: 'CARV', view: [44.82, -93.79, 10] },
    uvaalbemarle: { label: 'University of Virginia Library — Charlottesville & Albemarle Aerials (1937–1996)', badge: 'UVA', view: [38.03, -78.49, 10] },
    willcountyil: { label: 'Will County GIS — South Chicagoland Historic Aerials (1975–1995)', badge: 'WILL', view: [41.45, -87.98, 10] },
    slnsw: { label: 'State Library of New South Wales — Historic Sydney & NSW Photography (1845–2004)', badge: 'SLNSW', view: [-33.86, 151.20, 9] },
    orleansarchives: { label: 'Orléans Métropole Archives — WWII Orléans Photography (1940–1944)', badge: 'ORL', view: [47.902, 1.906, 13] },
    lavalquebec: { label: 'Université Laval Library — Historic Québec Architecture & Heritage (1880s–2004)', badge: 'LAV', view: [46.81, -71.22, 7] },
    trondheimarchives: { label: 'Trondheim Municipal Archives — Historic Trondheim Streetscapes (1870s–2004)', badge: 'TRD', view: [63.4305, 10.3951, 12] },
    catalunyadigital: { label: 'Memòria Digital de Catalunya — Historic Catalonia Photography (1870s–2004)', badge: 'CAT', view: [41.65, 1.85, 8] },
    uknationalarchives: { label: 'The National Archives (UK) — Africa, Caribbean & Commonwealth (CO 1069)', badge: 'TNA', view: [4.0, 20.0, 3] },
    hastingsontario: { label: 'Community Archives of Belleville & Hastings County — Historic Ontario (1870s–2004)', badge: 'BEL', view: [44.22, -77.40, 9] },
    nasjonalbibno: { label: 'National Library of Norway (Nasjonalbiblioteket) — Historic Norway (1870s–1990s)', badge: 'NBNO', view: [61.5, 9.5, 6] },
    linzamrhein: { label: 'Stadtarchiv Linz am Rhein — Historic Middle Rhine Photography (1880s–2004)', badge: 'LINZ', view: [50.566, 7.281, 12] },
    banqquebec: { label: 'Bibliothèque et Archives nationales du Québec (BAnQ) — Historic Québec (1860s–2004)', badge: 'BANQ', view: [45.51, -73.56, 8] },
    alkmaararchief: { label: 'Regionaal Archief Alkmaar — Historic North Holland Photography (1870s–2004)', badge: 'ALK', view: [52.632, 4.748, 11] },
    uwlibraries: { label: 'University of Washington Libraries — Historic Pacific Northwest (1870s–2004)', badge: 'UW', view: [47.61, -122.33, 8] },
    maineolibrary: { label: 'Maine GeoLibrary — Coastal & Regional Historic Orthophotos (1982–2004)', badge: 'ME82', view: [44.25, -69.65, 7] },
    baltimoreaerials: { label: 'Baltimore County GIS — Historic Aerial Photography (1938–2001)', badge: 'BALT', view: [39.42, -76.62, 10] },
    austinaerials: { label: 'City of Austin GIS — Historic Aerial Photography (1940–2003)', badge: 'ATX', view: [30.28, -97.74, 10] },
    buncombeaerials: { label: 'Buncombe County GIS — Asheville & Blue Ridge Historic Aerials (1982–1998)', badge: 'AVL', view: [35.60, -82.55, 10] },
    yukonaerials: { label: 'Government of Yukon Geomatics — Historic Sub-Arctic Aerials (1987–2004)', badge: 'YK', view: [61.5, -135.5, 6] },
    sonomaaerials: { label: 'Sonoma County GIS — Wine Country & Coast Historic Aerials (1993 & 2004)', badge: 'SON', view: [38.48, -122.82, 10] },
    whaifinder: { label: 'UW-Madison Robinson Map Library — Wisconsin Historic Aerials (1947–2001)', badge: 'WHA', view: [44.55, -89.85, 7] },
    miamidadeaerials: { label: 'Miami-Dade County GIS — Miami, Beaches & Everglades Historic Aerials (1999–2003)', badge: 'MIA', view: [25.76, -80.25, 10] },
    isgsillinois: { label: 'Illinois State Geological Survey (ISGS) — Chicago & Illinois Historic Aerials (1938–2004)', badge: 'IL38', view: [40.85, -88.95, 7] },
    thurstonaerials: { label: 'Thurston County GIS — Olympia & South Puget Sound Historic Aerials (1996–2003)', badge: 'OLY', view: [46.97, -122.86, 10] },
    elpasoaerials: { label: 'City of El Paso GIS — Borderland & Franklin Mountains Historic Aerials (1956–2003)', badge: 'ELP', view: [31.80, -106.42, 10] },
    rockcountywi: { label: 'Rock County GIS — Janesville & Beloit Historic Aerials (1950–1996)', badge: 'RWI', view: [42.67, -89.04, 10] },
    deserontoarchives: { label: 'Deseronto Archives — Historic Bay of Quinte, WWI Aviation & Ontario (1875–2001)', badge: 'DES', view: [44.20, -77.05, 11] },
    bramptonaerials: { label: 'City of Brampton GIS — Greater Toronto Area Historic Aerials (1994 & 2002)', badge: 'BRM', view: [43.72, -79.76, 11] },
    landesarchivbw: { label: 'Landesarchiv Baden-Württemberg — Historic Southwest Germany Archive (1910–2003)', badge: 'LABW', view: [48.78, 9.18, 7] },
    texastsla: { label: 'Texas State Library & Archives Commission (TSLAC) — Historic Texas (1905–1975)', badge: 'TXA', view: [30.35, -97.70, 6] },
    niagaraaerials: { label: 'Niagara Region GIS — Niagara Falls & Peninsula Historic Aerials (2000)', badge: 'NIA', view: [43.08, -79.22, 10] },
    paolomonti: { label: 'BEIC Fondo Paolo Monti — Historic Italy Architecture & Street Views (1950–1982)', badge: 'PMO', view: [44.65, 10.95, 6] },
    victoriabc: { label: 'City of Victoria Archives — Property Assessment Photos (1959–1974)', badge: 'VIC', view: [48.426, -123.362, 13] },
    cornelllibrary: { label: 'Cornell University Library — Historic World Architecture & Views (1850–1960)', badge: 'COR', view: [46.5, 5.0, 3] },
    bopnzaerials: { label: 'Bay of Plenty Regional Council — Historic Aerials (1959–1995, New Zealand)', badge: 'BOP', view: [-37.90, 176.45, 9] },
    ontariony: { label: 'Ontario County NY (OnCOR) — Finger Lakes Historic Aerials (1954–1990)', badge: 'ONT', view: [42.85, -77.26, 10] },
    leonflaerials: { label: 'Tallahassee–Leon County GIS — Florida Capital Historic Aerials (1937–2001)', badge: 'LEO', view: [30.455, -84.275, 10] },
    nconemapaerials: { label: 'NC OneMap — North Carolina Statewide Historic Orthophotos (1995–2004)', badge: 'NCO', view: [35.55, -79.35, 7] },
    iowaaerials: { label: 'Iowa State University GIS — Statewide Historic Orthophotos (1930–2004)', badge: 'IOW', view: [42.02, -93.50, 7] },
    walloniaaerials: { label: 'Géoportail de la Wallonie (SPW) — Belgium Historic Orthophotos (1971–2000)', badge: 'WAL', view: [50.32, 4.90, 8] },
    montgomeryhp: { label: 'Montgomery Planning — Historic Preservation 35mm Slide Archive (1961–2003)', badge: 'MHP', view: [39.11, -77.16, 10] },
    greenvillesc: { label: 'Greenville County GIS — Upstate South Carolina Historic Aerials (1989 & 2003)', badge: 'GSC', view: [34.87, -82.38, 10] },
    lincolnne: { label: 'City of Lincoln & Lancaster County GIS — Nebraska Historic Aerials (1941–2002)', badge: 'LNE', view: [40.81, -96.69, 10] },
    brazostx: { label: 'City of Bryan / Brazos County GIS — Texas Historic Aerials (1936–1988)', badge: 'BRZ', view: [30.65, -96.34, 10] },
    jeffersonla: { label: 'Jefferson Parish GIS — Pre-Katrina Greater New Orleans Historic Aerials (1995–2003)', badge: 'JLA', view: [29.88, -90.14, 10] },
    qhrqueensland: { label: 'Queensland Heritage Register — Historic Queensland Places (1964–2004)', badge: 'QHR', view: [-23.50, 147.80, 5] },
    chartrespostcards: { label: 'Chartres Métropole — Vintage Postcards of Chartres (1900s–1930s)', badge: 'CHR', view: [48.447, 1.489, 14] },
    rigisri: { label: 'Rhode Island GIS (RIGIS) — Statewide Historic Aerials (1939–2004)', badge: 'RI', view: [41.68, -71.50, 9] },
    taipeiaerials: { label: 'Taipei City Government HistoryGIS — Historic Taipei Orthophotos (1973–2000)', badge: 'TPE', view: [25.055, 121.545, 12] },
    nashvilletn: { label: 'Metro Nashville GIS — Davidson County Historic Aerials (1996–2004)', badge: 'NSH', view: [36.165, -86.78, 10] },
    capetownaerials: { label: 'City of Cape Town — Historic Aerial Photography (1926–2004, South Africa)', badge: 'CPT', view: [-33.96, 18.49, 10] },
    marlboroughnz: { label: 'Marlborough District Council — Historic Marlborough Aerials (1938–2004, NZ)', badge: 'MBNZ', view: [-41.48, 173.88, 9] },
    puertoricoaerials: { label: 'USDA NRCS — Puerto Rico & U.S. Virgin Islands Historic Aerials (1963–2004)', badge: 'PR', view: [18.22, -66.20, 9] },
    qldstatearchives: { label: 'Queensland State Archives — Historic Queensland Photography (1870s–2004)', badge: 'QSA', view: [-23.50, 147.80, 5] },
    naumannpostcards: { label: 'Holger Naumann Collection — Pre-WWII Dresden & Saxony Postcards (1898–1944)', badge: 'DRES', view: [51.052, 13.742, 12] },
    eastridinguk: { label: 'East Riding Archives — Historic East Yorkshire Photography (1880s–1990s)', badge: 'ERY', view: [53.88, -0.45, 10] },
    waterarchives: { label: 'CSU Water Archives — Vintage Western U.S. Dams & Rivers Postcards (1900s–1960s)', badge: 'WATR', view: [42.50, -112.50, 6] },
    ignfrance: { label: 'IGN France Géoplateforme — Nationwide Historic Orthophotos (1950–1980)', badge: 'IGNF', view: [46.60, 2.35, 6] },
    spainpnoa: { label: 'IGN Spain (PNOA Histórico) — Nationwide Historic Aerials of Spain (1956–2004)', badge: 'ESP', view: [40.10, -3.70, 6] },
    swisstopo46: { label: 'swisstopo — 1946 Historical Aerial Survey of Switzerland (SWISSIMAGE 1946)', badge: 'CH46', view: [46.82, 8.22, 8] },
    cataloniaicgc: { label: 'ICGC Catalonia — Historic Aerial Orthophotos of Catalonia (1945–2004)', badge: 'ICGC', view: [41.55, 2.05, 8] },
    kingcowa: { label: 'King County GIS — Seattle & King County Historic Aerials (1936–2002)', badge: 'KCWA', view: [47.56, -122.25, 10] },
    njcoastal20: { label: 'New Jersey GIS — 1920 Coastal Historic B&W Aerials', badge: 'NJ', view: [39.65, -74.28, 9] },
    pasdapa: { label: 'PASDA Penn State — Pennsylvania Historic Aerials (1990–2004)', badge: 'PA', view: [40.60, -77.60, 7] },
    boulderco: { label: 'Boulder County GIS — Boulder & Front Range Historic Aerials (1977–2000)', badge: 'BOCO', view: [40.08, -105.28, 10] },
    hillsb38: { label: 'Hillsborough County GIS — 1938 Tampa Bay Historic Aerials', badge: 'TPA', view: [27.94, -82.36, 10] },
    powerhouseau: { label: 'Powerhouse Museum (MAAS) — Historic Sydney & NSW Photography (1870s–1940s)', badge: 'MAAS', view: [-33.868, 151.209, 12] },
    warsawaerials: { label: 'City of Warsaw GIS — Historic Aerials of Warsaw (1935–2001)', badge: 'WAW', view: [52.23, 21.01, 12] },
    helsinkiaerials: { label: 'City of Helsinki Open Data — Historic Orthophotos of Helsinki (1932–2004)', badge: 'HELA', view: [60.19, 24.96, 11] },
    berlin1928: { label: 'Geoportal Berlin — 1928 Weimar & 1953 Postwar Divided Berlin Aerials', badge: 'BER', view: [52.52, 13.40, 11] },
    czechia1950s: { label: 'CENIA Czechia — 1950s Nationwide Historical Orthophoto (1952–1954)', badge: 'CZ50', view: [49.80, 15.47, 7] },
    tuscany1954: { label: 'Regione Toscana (Geoscopio) — Historic Orthophotos of Tuscany (1954–1996)', badge: 'TOSC', view: [43.55, 11.15, 8] },
    luxembourg67: { label: 'Géoportail Luxembourg (ACT) — Nationwide Historic Orthophotos (1967–2004)', badge: 'LUX', view: [49.75, 6.13, 10] },
    ohiolakeerie: { label: 'Ohio DNR Office of Coastal Management — Lake Erie Historic Aerials (1937–1980)', badge: 'OH', view: [41.60, -82.05, 9] },
    saopaulo2004: { label: 'GeoSampa Prefeitura de São Paulo — 2004 Historic Orthophoto (MDC 2004)', badge: 'SP04', view: [-23.56, -46.64, 11] },
    lombardy1954: { label: 'Regione Lombardia (Geoportale) — Historic Orthophotos of Lombardy (1954–2003)', badge: 'LOMB', view: [45.55, 9.65, 9] },
    italypostcards: { label: 'Historic Vintage Postcards of Italy (1860s–1970s)', badge: 'ITPC', view: [43.00, 12.20, 6] },
    vorarlbergaerials: { label: 'Land Vorarlberg (VoGIS) — Historic Aerials of Vorarlberg, Austria (1930s–2001)', badge: 'VOGI', view: [47.34, 9.78, 10] },
    nrwaerials: { label: 'Geobasis NRW — Historic Aerial Orthophotos of North Rhine-Westphalia, Germany (1951–2003)', badge: 'NRW', view: [51.35, 7.18, 9] },
    emiliaaerials: { label: 'Regione Emilia-Romagna — Historic Aerials of Emilia-Romagna (1936–1992)', badge: 'RER', view: [44.52, 11.45, 9] },
    ottawaaerials: { label: 'City of Ottawa (GeoOttawa) — Historic Aerials of Ottawa, Canada (1928–2002)', badge: 'OTT', view: [45.415, -75.695, 12] },
    bogotaaerials: { label: 'IDECA Catastro Bogotá — Historic Orthophotos of Bogotá, Colombia (1998–2004)', badge: 'BOG', view: [4.635, -74.095, 12] },
    bavariaaerials: { label: 'Bavaria Open Data (LDBV) — Historic Orthophotos of Bavaria, Germany (2003–2004)', badge: 'BYOD', view: [48.28, 11.65, 8] },
    vermontaerials: { label: 'Vermont Center for Geographic Information (VCGI) — Statewide Historic B&W Orthophotos (1974–2000)', badge: 'VCGI', view: [44.05, -72.72, 8] },
    nysgisaerials: { label: 'New York State ITS GIS — Statewide Historic Orthophotos of New York (1994–2004)', badge: 'NYS', view: [42.65, -75.60, 7] },
    francepostcards: { label: 'Historic Vintage Postcards of France (1880s–1970s)', badge: 'FRPC', view: [46.85, 2.35, 6] },
    belgiumpostcards: { label: 'Historic Vintage Postcards of Belgium (1890s–1970s)', badge: 'BEPC', view: [50.65, 4.45, 8] },
    gsijapanaerials: { label: 'Geospatial Information Authority of Japan (GSI) — Nationwide Historic Aerials (1945–1990)', badge: 'GSI', view: [35.68, 137.50, 6] },
    viennaaerials: { label: 'City of Vienna (Stadt Wien Open Data) — Historic Aerials of Vienna, Austria (1938–1992)', badge: 'VIE', view: [48.208, 16.374, 12] },
    sydney1943: { label: 'NSW Spatial Services (SIX Maps) — 1943 WWII Historic Aerial Survey of Sydney, Australia', badge: 'SYD43', view: [-33.868, 151.209, 12] },
    portugal1995: { label: 'Direção-Geral do Território (DGT) — 1995 Nationwide Historic Orthophotos of Portugal', badge: 'PT95', view: [39.55, -8.35, 7] },
    torontoaerials: { label: 'City of Toronto Open Data — Historic Aerials of Toronto, Canada (1931–2003)', badge: 'TOR', view: [43.662, -79.385, 12] },
    southtyrolaerials: { label: 'Autonomous Province of Bolzano – South Tyrol — Historic Alpine Orthophotos (1982–2003)', badge: 'BZIT', view: [46.63, 11.42, 9] },
    minnesotaaerials: { label: 'Minnesota Geospatial Information Office (MnGeo) — Statewide Historic Aerials (1938–2004)', badge: 'MNG', view: [45.25, -93.80, 7] },
    virginia2002: { label: 'Virginia Geographic Information Network (VGIN) — 2002 Statewide VBMP Historic Orthophotos', badge: 'VA02', view: [37.55, -78.10, 7] },
    ukpostcards: { label: 'Historic Vintage Postcards of the United Kingdom (1890s–1970s)', badge: 'UKPC', view: [53.40, -2.20, 6] },
    bnfgallica: { label: 'Bibliothèque nationale de France (BnF / Gallica) — Historic Photography Archive (1850s–1950s)', badge: 'BNF', view: [48.856, 2.352, 7] },
    coronaatlas: { label: 'CORONA Atlas of the Middle East & Eurasia — Cold War Spy Satellite Imagery (1963–1972)', badge: 'CRNA', view: [34.50, 44.50, 4] },
    cyprusaerials: { label: 'Cyprus Department of Lands & Surveys (DLS) — Historic Aerial Orthophotos (1963 & 1993)', badge: 'CYPR', view: [35.02, 33.28, 9] },
    sloveniaaerials: { label: 'Surveying and Mapping Authority of Slovenia (GURS) — Historic Aerial Orthophotos (1994–2004)', badge: 'SIAR', view: [46.12, 14.82, 8] },
    taiwancorona: { label: 'Academia Sinica Taiwan — 1966 & 1969 CORONA Satellite Imagery Archive', badge: 'TWCR', view: [24.35, 120.95, 8] },
    lazioaerials: { label: 'Regione Lazio & Rome — Historic Aerial Orthophotos (1954, 1998–1999 & 2002–2003)', badge: 'ROME', view: [41.89, 12.50, 9] },
    navarraaerials: { label: 'Navarra IDENA / SITNA — Historic Aerial Orthophotos of Navarre, Spain (1929–2000)', badge: 'NAVR', view: [42.68, -1.66, 9] },
    balearicsaerials: { label: 'Balearic Islands IDEIB — Historic Aerial Orthophotos (Mallorca, Menorca, Ibiza & Formentera, 1956–2002)', badge: 'BALE', view: [39.55, 2.85, 9] },
    portlandaerials: { label: 'PortlandMaps / City of Portland, Oregon — Historic Aerial Photography (1936–2004)', badge: 'PDX', view: [45.532, -122.668, 12] },
    germanypostcards: { label: 'Historic Vintage Postcards of Germany (1890s–1970s)', badge: 'DEPC', view: [51.16, 10.45, 6] },
    slsaustralia: { label: 'State Library of South Australia — Historic Photography Archive (1860s–1970s)', badge: 'SLSA', view: [-34.92, 138.60, 7] },
    leodis: { label: 'Leodis — Leeds Libraries & Wetherby Historical Trust Photographic Archive (1860s–2004)', badge: 'LEOD', view: [53.91, -1.42, 11] },
    britainfromabove: { label: 'Britain From Above — Aerofilms Historic Oblique Aerials (1919–1953)', badge: 'BFA', view: [53.93, -1.39, 6] },
    tuckdbpostcards: { label: 'TuckDB Postcards — Raphael Tuck & Sons Real Photograph Postcards (Yorkshire & Northern England, 1905–1955)', badge: 'TUCK', view: [53.93, -1.39, 8] },
    whatwashere: { label: 'What Was Here? — East Riding Archives & York Historic Street Views (1880s–1990s)', badge: 'WWH', view: [53.95, -0.70, 9] },
    kypworcester: { label: 'Know Your Place — Worcester City Historic Archives (1865–2004)', badge: 'WORC', view: [52.192, -2.221, 13] },
    hongkongaerials: { label: 'Hong Kong Lands Department — Historic Aerial Orthophotos (1963, 1976 & 1982)', badge: 'HKA', view: [22.305, 114.175, 12] },
    flandersortho: { label: 'Digitaal Vlaanderen — Flanders & Brussels Historic Aerial Orthophotos (1971, 1979–1990 & 2000–2003)', badge: 'FLAN', view: [51.05, 4.15, 9] },
    brandenburg1953: { label: 'GeoBasis-BB — Brandenburg 1953 Postwar Historic Aerial Survey', badge: 'BB53', view: [52.39, 13.55, 8] },
    polandgeoportal: { label: 'Poland Geoportal (GUGiK) — Nationwide Archival Orthophotos (1995–2004)', badge: 'PLOR', view: [52.00, 19.30, 6] },
    massgis: { label: 'MassGIS — Massachusetts Statewide Historic Aerials (1990s B&W & 2001 Color)', badge: 'MAGI', view: [42.26, -71.35, 8] },
    cantabriaaerials: { label: 'Gobierno de Cantabria (Mapas Cantabria) — Historic Aerial Orthophotos of Cantabria, Spain (1945–2001)', badge: 'CANT', view: [43.25, -4.02, 9] },
    alsaceaerials: { label: 'DataGrandEst / CIGAL — Historic Aerial Orthophotos of Alsace, France (1950–1998)', badge: 'ALSA', view: [48.28, 7.48, 9] },
    dcgisaerials: { label: 'DC GIS (OCTO) — Historic Aerial Orthophotos of Washington, D.C. (1927–2002)', badge: 'DCA', view: [38.905, -77.02, 12] },
    murciaaerials: { label: 'Región de Murcia (SitMurcia / Cartomur) — Historic Aerial Orthophotos of Murcia, Spain (1928–2002)', badge: 'MURC', view: [37.90, -1.25, 9] },
    brnoaerials: { label: 'GIS města Brna — Historic Aerial Orthophotos of Brno, Czechia (1953–2003)', badge: 'BRNO', view: [49.195, 16.607, 12] },
    lancashireaerials: { label: 'Lancashire County Council — Historic Aerial Photography of Lancashire, UK (1940s–2000)', badge: 'LANC', view: [53.80, -2.62, 9] },
    taiwanaerials: { label: 'Academia Sinica Taiwan — Historic Cities Aerial Archive (1945–1998)', badge: 'TWA', view: [23.85, 120.75, 8] },
    burnabyaerials: { label: 'City of Burnaby GIS — Historic Aerial Orthophotos (1930–1999, Metro Vancouver)', badge: 'BBY', view: [49.2488, -122.97, 12] },
    puglia1997: { label: 'Regione Puglia (SIT Puglia) — 1997 Historic Aerial Orthophotos of Puglia, Italy', badge: 'PUG', view: [40.95, 16.85, 8] },
    uruguay1966: { label: 'IDE Uruguay (IGM) — 1966 Nationwide Historical Aerial Survey of Uruguay', badge: 'UY66', view: [-33.25, -56.0, 7] },
    bwaerials: { label: 'LGL Baden-Württemberg — Historic Aerial Orthophotos (1950–1999, Germany)', badge: 'BWA', view: [48.62, 8.95, 8] },
    cuzkczechia: { label: 'ČÚZK Czechia — Archival Nationwide Orthophotos (1998–2004)', badge: 'CUZK', view: [49.82, 15.47, 7] },
    sandiegoaerials: { label: 'County of San Diego GIS — La Mesa, Lemon Grove & East County Historic Aerials (1995–1997)', badge: 'SDCA', view: [32.756, -117.024, 13] },
    aucklandaerials: { label: 'Auckland Council (GeoMaps) — Historic Aerial Photography of Auckland (1940s–1990s, New Zealand)', badge: 'AKL', view: [-36.85, 174.76, 11] },
    estoniaaerials: { label: 'Estonian Land Board (Maa-amet) — Historic Nationwide Orthophotos of Estonia (1994–2003)', badge: 'EEOR', view: [58.75, 25.0, 7] },
    maricopaaerials: { label: 'Maricopa County GIS — Phoenix & Valley of the Sun Historic Aerials (1930–1997, Arizona)', badge: 'PHX', view: [33.46, -112.01, 10] },
    durbanaerials: { label: 'eThekwini Municipality — Historic Aerial Photography of Durban (1994–1999, South Africa)', badge: 'DBN', view: [-29.858, 30.97, 11] },
    adelaidearchives: { label: 'City of Adelaide Archives — Historic Photos of Adelaide (1837–1980s, South Australia)', badge: 'ADL', view: [-34.9285, 138.6007, 14] },
    craigaura: { label: 'CRAIG — Auvergne-Rhône-Alpes Historic Aerial Orthophotos (1948–1999, France)', badge: 'AURA', view: [45.65, 4.45, 8] },
    frenchantilles: { label: 'IGN France Géoplateforme — French Caribbean Islands Historic Orthophotos (1950–1965)', badge: 'ANT', view: [16.15, -61.55, 8] },
    bermudaaerials: { label: 'Government of Bermuda GIS — Historic Aerial Photography of Bermuda (1941–1997)', badge: 'BDA', view: [32.315, -64.77, 12] },
    sjplarbuckle: { label: 'San José Public Library — Historic Photograph Collection (Public Domain, 1849–1970)', badge: 'SJPH', view: [37.3352, -121.8910, 13] },
    sjplpostcards: { label: 'San José Public Library — Historic Postcard Collection (Public Domain, 1880s–1920s)', badge: 'SJPC', view: [37.3352, -121.8910, 13] },
    bancrofteqf1906: { label: 'UC Berkeley Bancroft Library — 1906 Earthquake & Fire Photographs', badge: 'EQF', view: [37.7830, -122.4150, 13] },
    bancroftpostcards: { label: 'UC Berkeley Bancroft Library — Edward H. Mitchell Postcards (1898–1919)', badge: 'BANC', view: [37.7749, -122.4194, 7] },
    uscchs: { label: 'California Historical Society Collection — USC Libraries (1860–1930, Public Domain)', badge: 'CHS', view: [34.0522, -118.2437, 6] },
    leowehrli: { label: 'ETH-Bibliothek Zürich — Leo Wehrli Expeditions (Africa, South America, Middle East & Europe, 1890s–1940s)', badge: 'LWZ', view: [24.0, 5.0, 3] },
    timeatlaspostcards: { label: 'EPFL TimeAtlas — AI-Geolocated Historical Postcards (Europe, Egypt & Turkey, 1890s–1970s)', badge: 'TA', view: [47.5, 14.0, 4] },
    lyongadagne: { label: 'Musée Gadagne (Ville de Lyon) — Vintage Postcards of Lyon (1900s–1930s)', badge: 'LYO', view: [45.7640, 4.8357, 13] },
    schwarzenbach: { label: 'Swiss National Library (CH-NB) — Annemarie Schwarzenbach Global Archive (1933–1942)', badge: 'CHNB', view: [30.0, 26.0, 3] },
    mittelholzer: { label: 'ETH-Bibliothek Zürich — Walter Mittelholzer Expeditions & Flights (1923–1934)', badge: 'WMZ', view: [24.0, 14.0, 3] },
    kitlv: { label: 'KITLV / Leiden University Libraries — Southeast Asia, India & Caribbean (1860s–1940s)', badge: 'KITLV', view: [2.0, 108.0, 4] },
    matson: { label: 'Library of Congress — G. Eric & Edith Matson Collection (Middle East & East Africa, 1898–1946)', badge: 'MATS', view: [31.5, 36.5, 5] },
    nacpoland: { label: 'Narodowe Archiwum Cyfrowe — National Digital Archives of Poland (1910–1989)', badge: 'NAC', view: [52.0, 20.5, 5] },
    tropenmuseum: { label: 'Wereldmuseum Amsterdam (Tropenmuseum) — Indonesia, SE Asia, Africa & Caribbean (1860s–1980s)', badge: 'TM', view: [-2.5, 110.0, 4] },
    margolies: { label: 'Library of Congress — John Margolies Roadside America Archive (1972–1998)', badge: 'JMR', view: [39.5, -98.35, 4] },
    utrechtsarchief: { label: 'Het Utrechts Archief — Utrecht & Dutch Railways Historic Archive (1860s–1993)', badge: 'HUA', view: [52.0907, 5.1214, 8] },
    mppfrance: { label: 'Médiathèque du patrimoine et de la photographie — France, Morocco, Cameroon & Greece (1851–1994)', badge: 'MPP', view: [39.5, 6.5, 4] },
    bundesarchiv: { label: 'Bundesarchiv — German Federal Archive Cities, Architecture & Views (1867–1991)', badge: 'BArch', view: [51.8, 11.9, 6] },
    ethfriedli: { label: 'ETH-Bibliothek Zürich — Werner Friedli Swissair Aerials (1939–1975)', badge: 'LBS', view: [46.82, 8.23, 8] },
  };

  function fillArchiveTemplate(tpl, imgKey, pid) {
    if (!tpl) return '';
    let out = tpl;
    if (out.includes('{v0}') || out.includes('{v1}') || out.includes('{v2}')) {
      const parts = imgKey.split('|');
      for (let i = 0; i < parts.length; i++) {
        out = out.replace(new RegExp(`\\{v${i}\\}`, 'g'), parts[i]);
      }
    }
    return out.replace(/\{v\}/g, imgKey).replace(/\{id\}/g, pid);
  }

  class ExternalPhoto {
    constructor(
      album,
      catalogId,
      title,
      notes,
      filename,
      year,
      yearLabel,
      width,
      height,
      lat,
      lng,
      displayLat,
      displayLng,
      locationCount,
      locationIndex,
      ruleKey,
      pageToken
    ) {
      this.album = album;
      this.catalogId = catalogId;
      this.title = title;
      this.notes = notes;
      this.filename = filename;
      this.year = year;
      this.yearLabel = yearLabel;
      this.width = width;
      this.height = height;
      this.lat = lat;
      this.lng = lng;
      this.displayLat = displayLat;
      this.displayLng = displayLng;
      this.locationCount = locationCount;
      this.locationIndex = locationIndex;
      this._r = ruleKey;
      this._pt = pageToken;
      this._alignment = null;
    }

    get id() {
      return this.album === 'opensfhistory'
        ? `osfh:${this.filename}`
        : `${this.album}:${this.catalogId}`;
    }

    get decade() {
      return this.year ? Math.floor(this.year / 10) * 10 : null;
    }

    get locationName() {
      if (this.album === 'pastvu' && this.notes) {
        const city = this.notes.split(' · ')[0].trim();
        if (city) return `${city} (PastVu)`;
      }
      if (this.album === 'curatescape' && this.notes) {
        const site = this.notes.split(' · ')[0].trim();
        if (site) return site;
      }
      if (this.album === 'photogrammar' && this.notes) {
        const parts = this.notes.split(' · ');
        if (parts.length > 1 && parts[1].trim()) return parts[1].trim();
      }
      if (
        (this.album === 'dimu' ||
          this.album === 'europeana' ||
          this.album === 'slvcua' ||
          this.album === 'ecan' ||
          this.album === 'saintmaur' ||
          this.album === 'hautsdeseine' ||
          this.album === 'fondspochard' ||
          this.album === 'albertkahn' ||
          this.album === 'portadelaide' ||
          this.album === 'archivalidaho' ||
          this.album === 'digitalcommonwealth' ||
          this.album === 'ajapaik' ||
          this.album === 'habshaer' ||
          this.album === 'loccommons' ||
          this.album === 'germanarchives' ||
          this.album === 'kypwest' ||
          this.album === 'floridaaerials' ||
          this.album === 'retrolens' ||
          this.album === 'natlibnz' ||
          this.album === 'montrealaerials' ||
          this.album === 'romaniapostcards' ||
          this.album === 'gaaerials' ||
          this.album === 'rcenetherlands' ||
          this.album === 'cuboulder' ||
          this.album === 'veriamacedonia' ||
          this.album === 'seattlearchives' ||
          this.album === 'nliireland' ||
          this.album === 'danmarkluftfoto' ||
          this.album === 'akonpostcards' ||
          this.album === 'helsinkimuseum' ||
          this.album === 'athensmuseum' ||
          this.album === 'swedenheritage' ||
          this.album === 'saaerials' ||
          this.album === 'ontarioair' ||
          this.album === 'quabbin' ||
          this.album === 'kyotopostcards' ||
          this.album === 'dijonpostcards' ||
          this.album === 'tasmaniaaerials' ||
          this.album === 'francemh' ||
          this.album === 'aomoriarchive' ||
          this.album === 'huntsvilleal' ||
          this.album === 'slqqueensland' ||
          this.album === 'maineaerials' ||
          this.album === 'tichnorpostcards' ||
          this.album === 'basqueaerials' ||
          this.album === 'brucksohn' ||
          this.album === 'tekniskamuseet' ||
          this.album === 'ndaerials' ||
          this.album === 'delawareaerials' ||
          this.album === 'canterburyflood' ||
          this.album === 'fairfaxaerials' ||
          this.album === 'wishoreline' ||
          this.album === 'fergussonindia' ||
          this.album === 'montanaaerials' ||
          this.album === 'southlandnz' ||
          this.album === 'guilfordaerials' ||
          this.album === 'wisconsin1930s' ||
          this.album === 'laccanada' ||
          this.album === 'hawaiiaerials' ||
          this.album === 'nationaalarchief' ||
          this.album === 'loudounaerials' ||
          this.album === 'arkansasaerials' ||
          this.album === 'alaskaahap' ||
          this.album === 'connecticutaerials' ||
          this.album === 'oregonaerials' ||
          this.album === 'dakotamnaerials' ||
          this.album === 'floridamemory' ||
          this.album === 'anmmaustralia' ||
          this.album === 'bulgariaarchives' ||
          this.album === 'quedenfeldt' ||
          this.album === 'umbriaaerials' ||
          this.album === 'oaklandmiaerials' ||
          this.album === 'annearundelaerials' ||
          this.album === 'montgomerymdaerials' ||
          this.album === 'pinellasaerials' ||
          this.album === 'henricoaerials' ||
          this.album === 'oregonprdaerials' ||
          this.album === 'browncountywi' ||
          this.album === 'swfwmdaerials' ||
          this.album === 'santaclara1995' ||
          this.album === 'nlwwales' ||
          this.album === 'fondstrutat' ||
          this.album === 'kansasaerials' ||
          this.album === 'idahoaerials' ||
          this.album === 'montana1990s' ||
          this.album === 'raleighnc' ||
          this.album === 'mississaugaaerials' ||
          this.album === 'stlouismn1939' ||
          this.album === 'washingtonaerials' ||
          this.album === 'carvermnaerials' ||
          this.album === 'uvaalbemarle' ||
          this.album === 'willcountyil' ||
          this.album === 'slnsw' ||
          this.album === 'orleansarchives' ||
          this.album === 'lavalquebec' ||
          this.album === 'trondheimarchives' ||
          this.album === 'catalunyadigital' ||
          this.album === 'uknationalarchives' ||
          this.album === 'hastingsontario' ||
          this.album === 'nasjonalbibno' ||
          this.album === 'linzamrhein' ||
          this.album === 'banqquebec' ||
          this.album === 'alkmaararchief' ||
          this.album === 'uwlibraries' ||
          this.album === 'maineolibrary' ||
          this.album === 'baltimoreaerials' ||
          this.album === 'austinaerials' ||
          this.album === 'buncombeaerials' ||
          this.album === 'yukonaerials' ||
          this.album === 'sonomaaerials' ||
          this.album === 'whaifinder' ||
          this.album === 'miamidadeaerials' ||
          this.album === 'isgsillinois' ||
          this.album === 'thurstonaerials' ||
          this.album === 'elpasoaerials' ||
          this.album === 'rockcountywi' ||
          this.album === 'deserontoarchives' ||
          this.album === 'bramptonaerials' ||
          this.album === 'landesarchivbw' ||
          this.album === 'texastsla' ||
          this.album === 'niagaraaerials' ||
          this.album === 'paolomonti' ||
          this.album === 'victoriabc' ||
          this.album === 'cornelllibrary' ||
          this.album === 'bopnzaerials' ||
          this.album === 'ontariony' ||
          this.album === 'leonflaerials' ||
          this.album === 'nconemapaerials' ||
          this.album === 'iowaaerials' ||
          this.album === 'walloniaaerials' ||
          this.album === 'montgomeryhp' ||
          this.album === 'greenvillesc' ||
          this.album === 'lincolnne' ||
          this.album === 'brazostx' ||
          this.album === 'jeffersonla' ||
          this.album === 'qhrqueensland' ||
          this.album === 'chartrespostcards' ||
          this.album === 'rigisri' ||
          this.album === 'taipeiaerials' ||
          this.album === 'nashvilletn' ||
          this.album === 'capetownaerials' ||
          this.album === 'marlboroughnz' ||
          this.album === 'puertoricoaerials' ||
          this.album === 'qldstatearchives' ||
          this.album === 'naumannpostcards' ||
          this.album === 'eastridinguk' ||
          this.album === 'waterarchives' ||
          this.album === 'ignfrance' ||
          this.album === 'spainpnoa' ||
          this.album === 'swisstopo46' ||
          this.album === 'cataloniaicgc' ||
          this.album === 'kingcowa' ||
          this.album === 'njcoastal20' ||
          this.album === 'pasdapa' ||
          this.album === 'boulderco' ||
          this.album === 'hillsb38' ||
          this.album === 'powerhouseau' ||
          this.album === 'warsawaerials' ||
          this.album === 'helsinkiaerials' ||
          this.album === 'berlin1928' ||
          this.album === 'czechia1950s' ||
          this.album === 'tuscany1954' ||
          this.album === 'luxembourg67' ||
          this.album === 'ohiolakeerie' ||
          this.album === 'saopaulo2004' ||
          this.album === 'lombardy1954' ||
          this.album === 'italypostcards' ||
          this.album === 'vorarlbergaerials' ||
          this.album === 'nrwaerials' ||
          this.album === 'emiliaaerials' ||
          this.album === 'ottawaaerials' ||
          this.album === 'bogotaaerials' ||
          this.album === 'bavariaaerials' ||
          this.album === 'vermontaerials' ||
          this.album === 'nysgisaerials' ||
          this.album === 'francepostcards' ||
          this.album === 'belgiumpostcards' ||
          this.album === 'gsijapanaerials' ||
          this.album === 'viennaaerials' ||
          this.album === 'sydney1943' ||
          this.album === 'portugal1995' ||
          this.album === 'torontoaerials' ||
          this.album === 'southtyrolaerials' ||
          this.album === 'minnesotaaerials' ||
          this.album === 'virginia2002' ||
          this.album === 'ukpostcards' ||
          this.album === 'bnfgallica' ||
          this.album === 'coronaatlas' ||
          this.album === 'cyprusaerials' ||
          this.album === 'sloveniaaerials' ||
          this.album === 'taiwancorona' ||
          this.album === 'lazioaerials' ||
          this.album === 'navarraaerials' ||
          this.album === 'balearicsaerials' ||
          this.album === 'portlandaerials' ||
          this.album === 'germanypostcards' ||
          this.album === 'slsaustralia' ||
          this.album === 'leodis' ||
          this.album === 'britainfromabove' ||
          this.album === 'tuckdbpostcards' ||
          this.album === 'whatwashere' ||
          this.album === 'kypworcester' ||
          this.album === 'hongkongaerials' ||
          this.album === 'flandersortho' ||
          this.album === 'brandenburg1953' ||
          this.album === 'polandgeoportal' ||
          this.album === 'massgis' ||
          this.album === 'cantabriaaerials' ||
          this.album === 'alsaceaerials' ||
          this.album === 'dcgisaerials' ||
          this.album === 'murciaaerials' ||
          this.album === 'brnoaerials' ||
          this.album === 'lancashireaerials' ||
          this.album === 'taiwanaerials' ||
          this.album === 'burnabyaerials' ||
          this.album === 'puglia1997' ||
          this.album === 'uruguay1966' ||
          this.album === 'bwaerials' ||
          this.album === 'cuzkczechia' ||
          this.album === 'sandiegoaerials' ||
          this.album === 'aucklandaerials' ||
          this.album === 'estoniaaerials' ||
          this.album === 'maricopaaerials' ||
          this.album === 'durbanaerials' ||
          this.album === 'adelaidearchives' ||
          this.album === 'craigaura' ||
          this.album === 'frenchantilles' ||
          this.album === 'bermudaaerials' ||
          this.album === 'sjplarbuckle' ||
          this.album === 'sjplpostcards' ||
          this.album === 'bancrofteqf1906' ||
          this.album === 'bancroftpostcards' ||
          this.album === 'uscchs' ||
          this.album === 'leowehrli' ||
          this.album === 'timeatlaspostcards' ||
          this.album === 'lyongadagne' ||
          this.album === 'schwarzenbach' ||
          this.album === 'mittelholzer' ||
          this.album === 'kitlv' ||
          this.album === 'matson' ||
          this.album === 'nacpoland' ||
          this.album === 'tropenmuseum' ||
          this.album === 'margolies' ||
          this.album === 'utrechtsarchief' ||
          this.album === 'mppfrance' ||
          this.album === 'bundesarchiv' ||
          this.album === 'ethfriedli') &&
        this.notes
      ) {
        const place = this.notes.split(' · ')[0].trim();
        if (place) return place;
      }
      const a = externalArchiveMeta.get(this.album);
      return getLocationLabelForArchive(this.album, this.lat, this.lng, a && a.city);
    }

    get albumTitle() {
      const a = externalArchiveMeta.get(this.album);
      return (a && a.title) || this.album;
    }

    get albumShortTitle() {
      const a = externalArchiveMeta.get(this.album);
      return (a && a.shortTitle) || this.album;
    }

    get albumShortUrl() {
      const a = externalArchiveMeta.get(this.album);
      return (a && a.sourceUrl) || '';
    }

    _rule() {
      const a = externalArchiveMeta.get(this.album);
      const rules = (a && a.urlRules) || {};
      return rules[this._r || 'default'] || rules.default || {};
    }

    get thumbUrl() {
      return fillArchiveTemplate(this._rule().thumb, this.filename, this.catalogId);
    }

    get previewUrl() {
      const r = this._rule();
      return fillArchiveTemplate(r.preview || r.thumb, this.filename, this.catalogId);
    }

    get fullUrl() {
      const r = this._rule();
      return fillArchiveTemplate(r.full || r.preview || r.thumb, this.filename, this.catalogId);
    }

    get downloadUrl() {
      return this.fullUrl;
    }

    get albumPhotoUrl() {
      const a = externalArchiveMeta.get(this.album);
      if (this._pt) {
        if (/^https?:\/\//i.test(this._pt)) return this._pt;
        if (a && a.pageTemplate) {
          return a.pageTemplate.replace(/\{p\}/g, this._pt).replace(/\{id\}/g, this.catalogId);
        }
      }
      return (
        fillArchiveTemplate(this._rule().page, this.filename, this.catalogId) ||
        (a && a.sourceUrl) ||
        ''
      );
    }
  }

  function getArchivePageLabel(slug) {
    switch (slug) {
      case 'opensfhistory':
        return 'OpenSFHistory Page ↗';
      case 'oldsf':
        return 'OldSF Page ↗';
      case 'oldphilly':
        return 'PhillyHistory Record ↗';
      case 'oldnyc':
        return 'NYPL / OldNYC Record ↗';
      case 'oldto':
        return 'Toronto Archives Record ↗';
      case 'oldams':
        return 'Stadsarchief Record ↗';
      case 'yesterdays':
        return 'Yesterdays.today Page ↗';
      case 'smapshot':
        return 'sMapshot 3D View ↗';
      case 'oldperth':
        return 'OldPerth / SLWA Page ↗';
      case 'imaginerio':
        return 'imagineRio Atlas ↗';
      case 'smvk':
        return 'Kringla / SMVK Record ↗';
      case 'pastvu':
        return 'PastVu Photo Page ↗';
      case 'photogrammar':
        return 'Library of Congress Record ↗';
      case 'fortepan':
        return 'Fortepan Photo Page ↗';
      case 'curatescape':
        return 'Curatescape Story Page ↗';
      case 'dimu':
        return 'DigitaltMuseum Record ↗';
      case 'europeana':
        return 'Europeana Record ↗';
      case 'slvcua':
        return 'State Library Victoria Viewer ↗';
      case 'ecan':
        return 'Canterbury Maps Portal ↗';
      case 'ourtownstories':
        return 'Our Town Stories Page ↗';
      case 'saintmaur':
        return 'Saint-Maur Open Data ↗';
      case 'albertkahn':
        return 'Albert-Kahn Open Data ↗';
      case 'portadelaide':
        return 'PAE Local History Flickr ↗';
      case 'archivalidaho':
        return 'U of Idaho Digital Page ↗';
      case 'digitalcommonwealth':
        return 'Digital Commonwealth Record ↗';
      case 'ajapaik':
        return 'Ajapaik Photo Page ↗';
      case 'kypbristol':
        return 'Know Your Place Bristol ↗';
      case 'kypwest':
        return 'Know Your Place West ↗';
      case 'layersoflondon':
        return 'Layers of London Record ↗';
      case 'stockholmskallan':
        return 'Stockholmskällan Record ↗';
      case 'habshaer':
        return 'HABS/HAER/HALS Commons Record ↗';
      case 'loccommons':
        return 'LOC / Wikimedia Commons Record ↗';
      case 'germanarchives':
        return 'Bundesarchiv / Fotothek Record ↗';
      case 'hautsdeseine':
        return 'Hauts-de-Seine Open Data ↗';
      case 'fondspochard':
        return 'Fonds Pochard Open Data ↗';
      case 'floridaaerials':
        return 'UFDC Aerial Viewer ↗';
      case 'retrolens':
        return 'Retrolens NZ Portal ↗';
      case 'natlibnz':
        return 'National Library NZ ↗';
      case 'geographhistoric':
        return 'Geograph / Commons ↗';
      case 'montrealaerials':
        return 'Montréal Open Data ↗';
      case 'romaniapostcards':
        return 'Europeana / INP ↗';
      case 'gaaerials':
        return 'Geoscience Australia ↗';
      case 'rcenetherlands':
        return 'Europeana / RCE ↗';
      case 'cuboulder':
        return 'CU Boulder LUNA ↗';
      case 'veriamacedonia':
        return 'Europeana / Veria ↗';
      case 'naraarchives':
        return 'NARA / Commons ↗';
      case 'seattlearchives':
        return 'Seattle / Commons ↗';
      case 'nliireland':
        return 'NLI Ireland / Commons ↗';
      case 'danmarkluftfoto':
        return 'Royal Danish Library ↗';
      case 'akonpostcards':
        return 'ÖNB AKON Postcard ↗';
      case 'helsinkimuseum':
        return 'Helsinki Museum / Commons ↗';
      case 'athensmuseum':
        return 'Europeana / Athens Museum ↗';
      case 'swedenheritage':
        return 'RAÄ Sweden / Commons ↗';
      case 'saaerials':
        return 'South Australia Aerials ↗';
      case 'ontarioair':
        return 'Western Libraries Ontario ↗';
      case 'quabbin':
        return 'MA DCR / Digital Commonwealth ↗';
      case 'kyotopostcards':
        return 'Kyoto Univ. Postcard DB ↗';
      case 'dijonpostcards':
        return 'Archives de Dijon Map ↗';
      case 'tasmaniaaerials':
        return 'Land Tasmania LISTmap ↗';
      case 'francemh':
        return 'POP Mémoire (France) ↗';
      case 'aomoriarchive':
        return 'Aomori Digital Archive ↗';
      case 'huntsvilleal':
        return 'City of Huntsville Archives ↗';
      case 'slqqueensland':
        return 'State Library QLD / Commons ↗';
      case 'maineaerials':
        return 'DigitalMaine / MGS Record ↗';
      case 'tichnorpostcards':
        return 'Boston Public Library / DC ↗';
      case 'basqueaerials':
        return 'geoEuskadi Fototeca ↗';
      case 'brucksohn':
        return 'Brück & Sohn / Commons ↗';
      case 'tekniskamuseet':
        return 'Tekniska museet / Commons ↗';
      case 'ndaerials':
        return 'North Dakota GIS Hub ↗';
      case 'delawareaerials':
        return 'Delaware FirstMap ↗';
      case 'canterburyflood':
        return 'Canterbury Maps (ECan) ↗';
      case 'fairfaxaerials':
        return 'Fairfax County Historic Imagery ↗';
      case 'wishoreline':
        return 'Wisconsin Shoreline Viewer ↗';
      case 'fergussonindia':
        return 'Boston Public Library / DC ↗';
      case 'montanaaerials':
        return 'Montana DNRC Imagery ↗';
      case 'southlandnz':
        return 'Environment Southland Maps ↗';
      case 'guilfordaerials':
        return 'Guilford County GIS ↗';
      case 'wisconsin1930s':
        return 'Wisconsin WHAIFinder ↗';
      case 'laccanada':
        return 'Library & Archives Canada ↗';
      case 'hawaiiaerials':
        return 'Hawaii Statewide GIS ↗';
      case 'nationaalarchief':
        return 'Nationaal Archief / Commons ↗';
      case 'loudounaerials':
        return 'Loudoun County LOGIS ↗';
      case 'arkansasaerials':
        return 'Arkansas GIS Office ↗';
      case 'alaskaahap':
        return 'USDA NRCS Alaska AHAP ↗';
      case 'connecticutaerials':
        return 'Connecticut ECO / MAGIC ↗';
      case 'oregonaerials':
        return 'Oregon Explorer / OSU ↗';
      case 'dakotamnaerials':
        return 'Dakota County MN GIS ↗';
      case 'floridamemory':
        return 'Florida Memory / Commons ↗';
      case 'anmmaustralia':
        return 'Australian Maritime Museum ↗';
      case 'bulgariaarchives':
        return 'Bulgarian State Archives ↗';
      case 'quedenfeldt':
        return 'ULB Düsseldorf / Commons ↗';
      case 'umbriaaerials':
        return 'Regione Umbria SIAT ↗';
      case 'oaklandmiaerials':
        return 'Oakland County GIS ↗';
      case 'annearundelaerials':
        return 'Anne Arundel County GIS ↗';
      case 'montgomerymdaerials':
        return 'Montgomery County GeoHub ↗';
      case 'pinellasaerials':
        return 'Pinellas County EGIS ↗';
      case 'henricoaerials':
        return 'Henrico County GIS ↗';
      case 'oregonprdaerials':
        return 'Oregon Parks & Recreation ↗';
      case 'browncountywi':
        return 'Brown County WI GIS ↗';
      case 'swfwmdaerials':
        return 'SWFWMD Open Data ↗';
      case 'santaclara1995':
        return 'Santa Clara County GIS ↗';
      case 'nlwwales':
        return 'National Library of Wales ↗';
      case 'fondstrutat':
        return 'Bibliothèque de Toulouse ↗';
      case 'kansasaerials':
        return 'Kansas GIS (DASC / KGS) ↗';
      case 'idahoaerials':
        return 'INSIDE Idaho / U of I Library ↗';
      case 'montana1990s':
        return 'Montana State Library GIS ↗';
      case 'raleighnc':
        return 'City of Raleigh Open GIS ↗';
      case 'mississaugaaerials':
        return 'City of Mississauga Open Data ↗';
      case 'stlouismn1939':
        return 'St. Louis County MN GIS ↗';
      case 'washingtonaerials':
        return 'Washington WaTech GIS ↗';
      case 'carvermnaerials':
        return 'Carver County MN GIS ↗';
      case 'uvaalbemarle':
        return 'UVA Library Geospatial Portal ↗';
      case 'willcountyil':
        return 'Will County IL GIS ↗';
      case 'slnsw':
        return 'State Library of NSW / Commons ↗';
      case 'orleansarchives':
        return 'Archives d’Orléans Métropole ↗';
      case 'lavalquebec':
        return 'Université Laval Library / Commons ↗';
      case 'trondheimarchives':
        return 'Trondheim byarkiv / Commons ↗';
      case 'catalunyadigital':
        return 'Memòria Digital de Catalunya ↗';
      case 'uknationalarchives':
        return 'The National Archives (UK) ↗';
      case 'hastingsontario':
        return 'Belleville & Hastings Archives ↗';
      case 'nasjonalbibno':
        return 'Nasjonalbiblioteket (Norway) ↗';
      case 'linzamrhein':
        return 'Stadtarchiv Linz am Rhein ↗';
      case 'banqquebec':
        return 'BAnQ Québec / Commons ↗';
      case 'alkmaararchief':
        return 'Regionaal Archief Alkmaar ↗';
      case 'uwlibraries':
        return 'UW Libraries / Commons ↗';
      case 'maineolibrary':
        return 'Maine GeoLibrary GIS ↗';
      case 'baltimoreaerials':
        return 'Baltimore County MD GIS ↗';
      case 'austinaerials':
        return 'City of Austin Open GIS ↗';
      case 'buncombeaerials':
        return 'Buncombe County NC GIS ↗';
      case 'yukonaerials':
        return 'Government of Yukon Geomatics ↗';
      case 'sonomaaerials':
        return 'Sonoma County CA GIS ↗';
      case 'whaifinder':
        return 'UW-Madison WHAIFinder ↗';
      case 'miamidadeaerials':
        return 'Miami-Dade County Open GIS ↗';
      case 'isgsillinois':
        return 'ISGS Illinois Clearinghouse ↗';
      case 'thurstonaerials':
        return 'Thurston County GeoData ↗';
      case 'elpasoaerials':
        return 'City of El Paso Open GIS ↗';
      case 'rockcountywi':
        return 'Rock County WI GIS ↗';
      case 'deserontoarchives':
        return 'Deseronto Archives / Commons ↗';
      case 'bramptonaerials':
        return 'City of Brampton GeoHub ↗';
      case 'landesarchivbw':
        return 'Landesarchiv Baden-Württemberg ↗';
      case 'texastsla':
        return 'Texas State Archives / Commons ↗';
      case 'niagaraaerials':
        return 'Niagara Region Open GIS ↗';
      case 'paolomonti':
        return 'BEIC Fondo Paolo Monti / Commons ↗';
      case 'victoriabc':
        return 'City of Victoria Archives ↗';
      case 'cornelllibrary':
        return 'Cornell University Library / Commons ↗';
      case 'bopnzaerials':
        return 'Bay of Plenty Regional Council GIS ↗';
      case 'ontariony':
        return 'Ontario County NY OnCOR GIS ↗';
      case 'leonflaerials':
        return 'Tallahassee–Leon County GIS ↗';
      case 'nconemapaerials':
        return 'NC OneMap Open GIS ↗';
      case 'iowaaerials':
        return 'Iowa State University GIS ↗';
      case 'walloniaaerials':
        return 'Géoportail de la Wallonie (SPW) ↗';
      case 'montgomeryhp':
        return 'Montgomery Planning Historic Preservation ↗';
      case 'greenvillesc':
        return 'Greenville County SC Open GIS ↗';
      case 'lincolnne':
        return 'Lincoln & Lancaster County GIS ↗';
      case 'brazostx':
        return 'City of Bryan & Brazos County GIS ↗';
      case 'jeffersonla':
        return 'Jefferson Parish Open GIS ↗';
      case 'qhrqueensland':
        return 'Queensland Heritage Register / Commons ↗';
      case 'chartrespostcards':
        return 'Chartres Métropole Archives ↗';
      case 'rigisri':
        return 'Rhode Island GIS (RIGIS) ↗';
      case 'taipeiaerials':
        return 'Taipei City HistoryGIS ↗';
      case 'nashvilletn':
        return 'Metro Nashville Open GIS ↗';
      case 'capetownaerials':
        return 'City of Cape Town Corporate GIS ↗';
      case 'marlboroughnz':
        return 'Marlborough Smart Maps GIS ↗';
      case 'puertoricoaerials':
        return 'USDA NRCS Geospatial Gateway ↗';
      case 'qldstatearchives':
        return 'Queensland State Archives / Commons ↗';
      case 'naumannpostcards':
        return 'Holger Naumann Collection / Commons ↗';
      case 'eastridinguk':
        return 'East Riding Archives / Commons ↗';
      case 'waterarchives':
        return 'CSU Water Archives / Commons ↗';
      case 'ignfrance':
        return 'IGN France Géoplateforme ↗';
      case 'spainpnoa':
        return 'IGN Spain (PNOA Histórico) ↗';
      case 'swisstopo46':
        return 'swisstopo (geo.admin.ch) ↗';
      case 'cataloniaicgc':
        return 'ICGC Catalonia Open GIS ↗';
      case 'kingcowa':
        return 'King County GIS Center ↗';
      case 'njcoastal20':
        return 'New Jersey Office of GIS (NJGIN) ↗';
      case 'pasdapa':
        return 'PASDA / Penn State Open GIS ↗';
      case 'boulderco':
        return 'Boulder County Open GIS ↗';
      case 'hillsb38':
        return 'Hillsborough County Open GIS ↗';
      case 'powerhouseau':
        return 'Powerhouse Museum (MAAS) / Commons ↗';
      case 'warsawaerials':
        return 'City of Warsaw GIS (Urząd m.st. Warszawy) ↗';
      case 'helsinkiaerials':
        return 'City of Helsinki Open Data (kartta.hel.fi) ↗';
      case 'berlin1928':
        return 'Geoportal Berlin (FIS-Broker) ↗';
      case 'czechia1950s':
        return 'CENIA Czechia Historical Orthophoto ↗';
      case 'tuscany1954':
        return 'Regione Toscana (Geoscopio) ↗';
      case 'luxembourg67':
        return 'Géoportail Luxembourg (ACT) ↗';
      case 'ohiolakeerie':
        return 'Ohio DNR Coastal Management ↗';
      case 'saopaulo2004':
        return 'GeoSampa (Prefeitura de São Paulo) ↗';
      case 'lombardy1954':
        return 'Regione Lombardia (Geoportale) ↗';
      case 'italypostcards':
        return 'Wikimedia Commons Vintage Postcards ↗';
      case 'vorarlbergaerials':
        return 'Land Vorarlberg VoGIS ↗';
      case 'nrwaerials':
        return 'Geobasis NRW OpenGeodata ↗';
      case 'emiliaaerials':
        return 'Regione Emilia-Romagna Geoportale ↗';
      case 'ottawaaerials':
        return 'City of Ottawa (GeoOttawa) ↗';
      case 'bogotaaerials':
        return 'IDECA Catastro Bogotá ↗';
      case 'bavariaaerials':
        return 'Bavaria Open Data (LDBV) ↗';
      case 'vermontaerials':
        return 'Vermont VCGI Open Geodata ↗';
      case 'nysgisaerials':
        return 'New York State ITS GIS ↗';
      case 'francepostcards':
        return 'Wikimedia Commons Vintage Postcards ↗';
      case 'belgiumpostcards':
        return 'Wikimedia Commons Vintage Postcards ↗';
      case 'gsijapanaerials':
        return 'GSI Japan Open Maps ↗';
      case 'viennaaerials':
        return 'City of Vienna Open Data ↗';
      case 'sydney1943':
        return 'NSW Spatial Services SIX Maps ↗';
      case 'portugal1995':
        return 'DGT Portugal Open Data ↗';
      case 'torontoaerials':
        return 'City of Toronto Open Data ↗';
      case 'southtyrolaerials':
        return 'South Tyrol Geoportal ↗';
      case 'minnesotaaerials':
        return 'Minnesota MnGeo WMS ↗';
      case 'virginia2002':
        return 'Virginia VGIN Open GIS ↗';
      case 'ukpostcards':
        return 'Wikimedia Commons Vintage Postcards ↗';
      case 'bnfgallica':
        return 'BnF / Gallica (Wikimedia Commons) ↗';
      case 'coronaatlas':
        return 'CORONA Atlas (CAST Univ. of Arkansas) ↗';
      case 'cyprusaerials':
        return 'Cyprus DLS Open Data Portal ↗';
      case 'sloveniaaerials':
        return 'Slovenia GURS e-Prostor ↗';
      case 'taiwancorona':
        return 'Academia Sinica Taiwan GIS ↗';
      case 'lazioaerials':
        return 'Regione Lazio Geoportale ↗';
      case 'navarraaerials':
        return 'Navarra IDENA / SITNA ↗';
      case 'balearicsaerials':
        return 'Balearic Islands IDEIB ↗';
      case 'portlandaerials':
        return 'PortlandMaps Open Data ↗';
      case 'germanypostcards':
        return 'Wikimedia Commons Vintage Postcards ↗';
      case 'slsaustralia':
        return 'State Library of South Australia (Commons) ↗';
      case 'leodis':
        return 'Leodis (Leeds Libraries / Wetherby) ↗';
      case 'britainfromabove':
        return 'Britain From Above (Aerofilms) ↗';
      case 'tuckdbpostcards':
        return 'TuckDB Postcards (Raphael Tuck) ↗';
      case 'whatwashere':
        return 'What Was Here? (East Riding & York) ↗';
      case 'kypworcester':
        return 'Know Your Place (Worcester) ↗';
      case 'hongkongaerials':
        return 'HK GeoTiles (Lands Dept.) ↗';
      case 'flandersortho':
        return 'Digitaal Vlaanderen (Geopunt) ↗';
      case 'brandenburg1953':
        return 'GeoBasis-BB (LGB Brandenburg) ↗';
      case 'polandgeoportal':
        return 'Poland Geoportal (GUGiK) ↗';
      case 'massgis':
        return 'MassGIS Open Data ↗';
      case 'cantabriaaerials':
        return 'Mapas Cantabria (INSPIRE) ↗';
      case 'alsaceaerials':
        return 'DataGrandEst / CIGAL ↗';
      case 'dcgisaerials':
        return 'Open Data DC (DC GIS) ↗';
      case 'murciaaerials':
        return 'SitMurcia / Cartomur (CC BY 4.0) ↗';
      case 'brnoaerials':
        return 'GIS města Brna (Historická ortofota) ↗';
      case 'lancashireaerials':
        return 'Lancashire Heritage Mapping ↗';
      case 'taiwanaerials':
        return 'Academia Sinica Taiwan GIS ↗';
      case 'burnabyaerials':
        return 'City of Burnaby GIS (BurnabyMap) ↗';
      case 'puglia1997':
        return 'SIT Regione Puglia ↗';
      case 'uruguay1966':
        return 'IDE Uruguay (Visualizador IGM) ↗';
      case 'bwaerials':
        return 'LGL Baden-Württemberg Open Data ↗';
      case 'cuzkczechia':
        return 'ČÚZK Geoportal Czechia (CC BY 4.0) ↗';
      case 'sandiegoaerials':
        return 'County of San Diego GIS (LUEG) ↗';
      case 'aucklandaerials':
        return 'Auckland Council GeoMaps (CC BY 4.0) ↗';
      case 'estoniaaerials':
        return 'Estonian Land Board (Maa-amet) ↗';
      case 'maricopaaerials':
        return 'Maricopa County GIS Historical Aerials ↗';
      case 'durbanaerials':
        return 'eThekwini Corporate GIS ImageServer ↗';
      case 'adelaidearchives':
        return 'City of Adelaide Open Data (CC BY) ↗';
      case 'craigaura':
        return 'CRAIG Open Data (Licence Ouverte) ↗';
      case 'frenchantilles':
        return 'IGN France Remonter le Temps (Licence Ouverte) ↗';
      case 'bermudaaerials':
        return 'Government of Bermuda GIS Portal ↗';
      case 'sjplarbuckle':
      case 'sjplpostcards':
        return 'SJPL Record ↗';
      case 'bancrofteqf1906':
      case 'bancroftpostcards':
        return 'Bancroft Record ↗';
      case 'uscchs':
        return 'USC CHS (Commons) ↗';
      case 'leowehrli':
        return 'ETH-Bibliothek (Commons) ↗';
      case 'timeatlaspostcards':
        return 'Europeana / TimeAtlas ↗';
      case 'lyongadagne':
        return 'Musée Gadagne / GrandLyon ↗';
      case 'schwarzenbach':
        return 'Swiss National Library (Commons) ↗';
      case 'mittelholzer':
        return 'ETH-Bibliothek (Commons) ↗';
      case 'kitlv':
        return 'KITLV / Leiden (Commons) ↗';
      case 'matson':
        return 'LOC Matson (Commons) ↗';
      case 'nacpoland':
        return 'NAC Poland (Commons) ↗';
      case 'tropenmuseum':
        return 'Tropenmuseum (Commons) ↗';
      case 'margolies':
        return 'LOC Margolies (Commons) ↗';
      case 'utrechtsarchief':
        return 'Het Utrechts Archief (Commons) ↗';
      case 'mppfrance':
        return 'MPP French Heritage (Commons) ↗';
      case 'bundesarchiv':
        return 'Bundesarchiv (Commons) ↗';
      case 'ethfriedli':
        return 'ETH-Bibliothek Friedli (Commons) ↗';
      default:
        return 'Archive Catalog Record ↗';
    }
  }

  function getArchiveScanLabel(slug) {
    return slug === 'opensfhistory' ? 'Watermarked Copy ↗' : 'Original Archive Scan ↗';
  }

  function getLocationLabelForArchive(slug, lat, lng, fallbackCity) {
    if (slug === 'opensfhistory') {
      const inSf = lat >= 37.65 && lat <= 37.85 && lng >= -122.55 && lng <= -122.35;
      return inSf ? 'San Francisco, CA' : 'California (OpenSFHistory)';
    }
    if (slug === 'yesterdays') {
      if (lat >= 33.0 && lat <= 35.0 && lng >= -118.5 && lng <= -116.0) return 'Inland Empire, CA';
      if (lat >= 37.85 && lat <= 38.25 && lng >= -78.75 && lng <= -78.25) return 'Charlottesville, VA';
      if (lat >= 37.2 && lat <= 37.85 && lng >= -77.9 && lng <= -77.1) return 'Richmond, VA';
      return fallbackCity || 'Virginia & California (Yesterdays)';
    }
    if (slug === 'smapshot') {
      if (lat >= 49.4 && lat <= 50.2 && lng >= 5.7 && lng <= 6.6) return 'Luxembourg';
      if (lat >= 48.0 && lng >= 7.5 && lng <= 11.5) return 'Germany (sMapshot)';
      if (lat >= 47.0 && lng >= 10.6 && lng <= 17.2) return 'Austria (sMapshot)';
      if (lat >= 45.8 && lat <= 47.9 && lng >= 5.9 && lng <= 10.6) return 'Switzerland & Alps';
      return fallbackCity || 'Europe (sMapshot)';
    }
    if (slug === 'smvk') {
      if (lat >= 55.0 && lat <= 69.5 && lng >= 10.5 && lng <= 24.5) return 'Sweden (SMVK)';
      if (lat >= 18.0 && lat <= 54.0 && lng >= 73.0 && lng <= 135.0) return 'China & East Asia (SMVK)';
      if (lat >= 24.0 && lat <= 46.0 && lng >= 122.0 && lng <= 146.0) return 'Japan (SMVK)';
      if (lat >= -35.0 && lat <= 37.0 && lng >= -18.0 && lng <= 52.0) return 'Africa (SMVK)';
      return fallbackCity || 'World Culture Museums (SMVK)';
    }
    if (slug === 'pastvu') {
      if (lat >= 51.2 && lat <= 51.8 && lng >= -0.6 && lng <= 0.3) return 'London, UK (PastVu)';
      if (lat >= 48.6 && lat <= 49.1 && lng >= 2.0 && lng <= 2.7) return 'Paris, France (PastVu)';
      if (lat >= 52.3 && lat <= 52.7 && lng >= 13.0 && lng <= 13.8) return 'Berlin, Germany (PastVu)';
      if (lat >= 49.9 && lat <= 50.3 && lng >= 14.2 && lng <= 14.7) return 'Prague, Czechia (PastVu)';
      if (lat >= 41.7 && lat <= 42.1 && lng >= 12.2 && lng <= 12.7) return 'Rome, Italy (PastVu)';
      if (lat >= 48.0 && lat <= 48.4 && lng >= 16.1 && lng <= 16.6) return 'Vienna, Austria (PastVu)';
      if (lat >= 41.6 && lat <= 42.1 && lng >= -88.0 && lng <= -87.4) return 'Chicago, IL (PastVu)';
      if (lat >= 33.7 && lat <= 34.4 && lng >= -118.7 && lng <= -117.9) return 'Los Angeles, CA (PastVu)';
      if (lat >= 35.4 && lat <= 35.9 && lng >= 139.3 && lng <= 140.0) return 'Tokyo, Japan (PastVu)';
      return fallbackCity || 'World Cities (PastVu)';
    }
    if (slug === 'fortepan') {
      if (lat >= 47.34 && lat <= 47.62 && lng >= 18.9 && lng <= 19.34) return 'Budapest, Hungary (Fortepan)';
      return 'Hungary (Fortepan)';
    }
    return fallbackCity || 'Historical Archive';
  }

  if (sfDataset && Array.isArray(sfDataset.locations)) {
    albumBySlug.set('opensfhistory', {
      slug: 'opensfhistory',
      title: sfDataset.sourceTitle || 'OpenSFHistory — Western Neighborhoods Project',
      shortTitle: sfDataset.sourceShortTitle || 'OpenSFHistory',
      shortUrl: sfDataset.sourceUrl || 'https://www.opensfhistory.org/',
      center: [37.768, -122.435],
      zoom: 12,
      geolocatedCount: sfDataset.geolocatedCount || 0,
    });
  }

  const rawAlignments = (alignmentsData && alignmentsData.byPhotoId) || {};
  const alignmentByPhotoId = new Map(Object.entries(rawAlignments));
  const photoIdSet = new Set(allPhotos.map((p) => p.id));
  const alignmentByCatalogId = new Map(
    Object.values(rawAlignments)
      .filter((a) => a && a.catalogId && (!a.photoId || !photoIdSet.has(a.photoId)))
      .map((a) => [String(a.catalogId), a])
  );

  // Lazy searchable text builder — avoids eagerly allocating 200,000+ strings at startup
  function getSearchText(p) {
    if (p._searchText !== undefined) return p._searchText;
    const info = p.info || {};
    const tagsStr = Array.isArray(info.tags) ? info.tags.join(' ') : '';
    const subjectsStr = Array.isArray(info.subjects) ? info.subjects.join(' ') : '';
    p._searchText = [
      p.title,
      p.notes,
      p.catalogId,
      p.yearLabel,
      p.filename,
      p.locationName,
      p.albumShortTitle,
      p.album,
      info.coverage,
      info.creator,
      info.source,
      info.collection,
      info.relation,
      info.publisher,
      tagsStr,
      subjectsStr,
      p._alignment ? 'then and now aligned street view past in present' : '',
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return p._searchText;
  }

  // Hydrate existing Google Photos album records
  allPhotos.forEach((p) => {
    const alb = albumBySlug.get(p.album) || {};
    if (!p.album) p.album = 'menlo-park';
    if (!p.albumTitle) p.albumTitle = alb.title || 'Menlo Park Historical Photo Archive';
    if (!p.albumShortTitle) p.albumShortTitle = alb.shortTitle || 'Menlo Park';
    if (!p.albumShortUrl) p.albumShortUrl = alb.shortUrl || 'https://photos.app.goo.gl/jRkKPneBYiDHSSpYA';

    const isSecondarySide = Boolean(p.info && Number(p.info.file_index) > 1);
    p._alignment =
      alignmentByPhotoId.get(p.id) ||
      (!isSecondarySide && p.catalogId ? alignmentByCatalogId.get(String(p.catalogId)) : null) ||
      null;

    if (p.baseUrl) {
      if (!p.thumbUrl) p.thumbUrl = `${p.baseUrl}=w360-h270-c`;
      if (!p.previewUrl) p.previewUrl = `${p.baseUrl}=w800`;
      if (!p.fullUrl) p.fullUrl = `${p.baseUrl}=w1600`;
      if (!p.downloadUrl) p.downloadUrl = `${p.baseUrl}=d`;
    }
    if (!p.albumPhotoUrl && alb.albumId && alb.albumKey) {
      p.albumPhotoUrl = `https://photos.google.com/share/${alb.albumId}/photo/${p.id}?key=${alb.albumKey}`;
    }
  });

  // Hydrate compact OpenSFHistory dataset (47,880+ geolocated SF photographs) via lazy ExternalPhoto
  const SF_BASE_URL = 'https://www.opensfhistory.org';
  const SF_RIGHTS =
    (sfDataset && sfDataset.rights) ||
    'Courtesy of a Private Collector / Western Neighborhoods Project. Watermarked web copies via OpenSFHistory.org. Responsibility for observance of copyright protections rests exclusively with the user.';

  if (sfDataset && Array.isArray(sfDataset.locations)) {
    externalArchiveMeta.set('opensfhistory', {
      slug: 'opensfhistory',
      title: sfDataset.sourceTitle || 'OpenSFHistory — Western Neighborhoods Project',
      shortTitle: sfDataset.sourceShortTitle || 'OpenSFHistory',
      city: 'San Francisco, CA',
      sourceUrl: `${SF_BASE_URL}/`,
      publisher: 'Western Neighborhoods Project (501(c)(3) Nonprofit)',
      rights: SF_RIGHTS,
      urlRules: {
        default: {
          thumb: `${SF_BASE_URL}/Image/400/{v}`,
          preview: `${SF_BASE_URL}/Image/800/{v}`,
          full: `${SF_BASE_URL}/Download/{v}`,
          page: `${SF_BASE_URL}/Display/{v}`,
        },
      },
    });
    for (let locIdx = 0; locIdx < sfDataset.locations.length; locIdx++) {
      const loc = sfDataset.locations[locIdx];
      const lat = loc[0];
      const lng = loc[1];
      const items = loc[2];
      if (!Array.isArray(items) || items.length === 0) continue;

      const n = items.length;
      const cosLat = Math.max(Math.cos(lat * DEG_TO_RAD), 0.2);

      for (let i = 0; i < n; i++) {
        const row = items[i];
        const filename = row[0];
        const title = row[1] || filename;
        const yearLabel = row[2] || 'Undated';
        const year = row[3] != null ? row[3] : null;
        const notes = row[4] || '';
        const thumbW = row[5] || 400;
        const thumbH = row[6] || 300;

        const id = `osfh:${filename}`;
        const slashPos = filename.lastIndexOf('/');
        const baseName = slashPos >= 0 ? filename.slice(slashPos + 1) : filename;
        const catalogId = baseName.replace(/\.(jpg|jpeg|png|gif)$/i, '');

        let displayLat = lat;
        let displayLng = lng;
        if (n > 1) {
          const angle = i * GOLDEN_ANGLE;
          const radiusDeg = 0.000095 * Math.sqrt(i + 1);
          displayLat = Math.round((lat + radiusDeg * Math.sin(angle)) * 1e7) / 1e7;
          displayLng = Math.round((lng + (radiusDeg * Math.cos(angle)) / cosLat) * 1e7) / 1e7;
        }

        const estFullH = Math.round((thumbH * 1000) / Math.max(thumbW, 1));
        const alignment = alignmentByPhotoId.get(id) || alignmentByCatalogId.get(catalogId) || null;

        const photo = new ExternalPhoto(
          'opensfhistory',
          catalogId,
          title,
          notes,
          filename,
          year,
          yearLabel,
          1000,
          estFullH,
          lat,
          lng,
          displayLat,
          displayLng,
          n,
          i,
          null,
          null
        );
        photo._alignment = alignment;
        allPhotos.push(photo);
      }
    }

    sfDataset.locations = null;
    allPhotos.sort((a, b) => (a.year || 9999) - (b.year || 9999));
  }

  // Base (built-in SF & Bay Area) collections stay resident in memory (~52k items, incl. all 116 aligned landmarks)
  const basePhotos = allPhotos;
  const ERA_INDEX_MAP = {
    '1800s': 0,
    '1900s': 1,
    '1920s': 2,
    '1940s': 3,
    '1960s': 4,
    '1980s': 5,
    unknown: 6,
  };
  let archiveCacheVersion = '20261222c';
  const MAX_LOADED_EXTERNAL_PHOTOS = 260000;
  const LAZY_LOAD_MIN_ZOOM = 8;

  const albumPhotoCounts = new Map();
  const baseEraCounts = [0, 0, 0, 0, 0, 0, 0];
  const baseEraCountsByAlbum = new Map();

  function getEraIndexForYear(year) {
    if (!year) return 6;
    if (year < 1900) return 0;
    if (year < 1920) return 1;
    if (year < 1940) return 2;
    if (year < 1960) return 3;
    if (year < 1980) return 4;
    return 5;
  }

  function makeLocationBucket(lat, lng) {
    const sinLat = Math.sin(lat * DEG_TO_RAD);
    const wy = 256 * (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI));
    const wx = 256 * ((lng + 180) / 360);
    return {
      key: `${lat},${lng}`,
      lat,
      lng,
      wx,
      wy,
      photos: [],
      hasAlignment: false,
      alignedPhoto: null,
      minYear: null,
      maxYear: null,
    };
  }

  function addPhotoToLocationIndex(byCoord, locations, p) {
    const key = `${p.lat},${p.lng}`;
    let loc = byCoord.get(key);
    if (!loc) {
      loc = makeLocationBucket(p.lat, p.lng);
      byCoord.set(key, loc);
      locations.push(loc);
    }
    loc.photos.push(p);
    if (p._alignment) {
      loc.hasAlignment = true;
      if (!loc.alignedPhoto) loc.alignedPhoto = p;
    }
    if (p.year) {
      if (loc.minYear === null || p.year < loc.minYear) loc.minYear = p.year;
      if (loc.maxYear === null || p.year > loc.maxYear) loc.maxYear = p.year;
    }
  }

  const baseByCoord = new Map();
  const baseLocations = [];
  for (let i = 0; i < basePhotos.length; i++) {
    const p = basePhotos[i];
    const alb = p.album;
    albumPhotoCounts.set(alb, (albumPhotoCounts.get(alb) || 0) + 1);
    const ei = getEraIndexForYear(p.year);
    baseEraCounts[ei]++;
    let albEras = baseEraCountsByAlbum.get(alb);
    if (!albEras) {
      albEras = [0, 0, 0, 0, 0, 0, 0];
      baseEraCountsByAlbum.set(alb, albEras);
    }
    albEras[ei]++;
    addPhotoToLocationIndex(baseByCoord, baseLocations, p);
  }

  // Lazy / on-demand external archive & spatial shard registry
  const manifestBySlug = new Map();
  const unitsBySlug = new Map(); // slug -> unitMeta[]
  const unitMetaById = new Map(); // unitId -> { id, slug, file, bbox, count, locs, sizeBytes, minYear, maxYear, eraCounts }
  const loadedUnits = new Map(); // unitId -> { id, slug, photos, locations, byCoord, photoCount, lastUsedAt }
  const loadingUnits = new Set(); // unitId currently in flight
  const failedUnits = new Set();
  const pendingUnitQueue = [];
  const pendingUnitSet = new Set();
  let overviewCells = []; // [{ unitId, slug, lat, lng, wx, wy, count, locs, minLat, minLng, maxLat, maxLng, minYear, maxYear, eraCounts }]
  let manifestTotalPhotos = 0;
  let manifestTotalLocations = 0;
  let manifestEraCounts = [0, 0, 0, 0, 0, 0, 0];
  let manifestLoaded = false;
  let totalLoadedExternalPhotos = 0;
  let activeFetchWorkers = 0;
  let lazyLoadTimer = null;
  let lazyRefreshTimer = null;

  function bboxIntersects(bbox, south, west, north, east, spansWorld) {
    if (!bbox) return true;
    if (bbox[2] < south || bbox[0] > north) return false;
    if (spansWorld) return true;
    return bbox[3] >= west && bbox[1] <= east;
  }

  function getCurrentPaddedBounds(pad = 0.2) {
    if (!map) return null;
    const b = map.getBounds().pad(pad);
    const south = b.getSouth();
    const north = b.getNorth();
    const west = b.getWest();
    const east = b.getEast();
    return {
      south,
      north,
      west,
      east,
      spansWorld: east - west >= 350,
    };
  }

  function getColocatedPhotos(photo) {
    const key = `${photo.lat},${photo.lng}`;
    const fb = state.filteredByCoord.get(key);
    if (fb && fb.photos.length) return fb.photos;
    const bb = baseByCoord.get(key);
    if (bb && bb.photos.length) return bb.photos;
    const slugUnits = unitsBySlug.get(photo.album);
    if (slugUnits) {
      for (let i = 0; i < slugUnits.length; i++) {
        const u = loadedUnits.get(slugUnits[i].id);
        if (u) {
          const ub = u.byCoord.get(key);
          if (ub && ub.photos.length) return ub.photos;
        }
      }
    }
    return [photo];
  }

  function evictLruUnitsIfNeeded() {
    if (totalLoadedExternalPhotos <= MAX_LOADED_EXTERNAL_PHOTOS) return;
    const vb = getCurrentPaddedBounds(0.35);
    const activeSearch = state.searchQuery.trim().length >= 2;

    while (totalLoadedExternalPhotos > MAX_LOADED_EXTERNAL_PHOTOS && loadedUnits.size > 1) {
      let oldestOffscreen = null;
      let oldestAny = null;

      loadedUnits.forEach((u) => {
        const isSelectedArchive = state.selectedAlbum !== 'all' && u.slug === state.selectedAlbum;
        // Keep all shards of the explicitly selected archive during an active text search
        if (isSelectedArchive && activeSearch) return;
        const meta = unitMetaById.get(u.id);
        const inView =
          vb && meta && meta.bbox
            ? bboxIntersects(meta.bbox, vb.south, vb.west, vb.north, vb.east, vb.spansWorld)
            : false;

        if (!inView && !isSelectedArchive) {
          if (!oldestOffscreen || u.lastUsedAt < oldestOffscreen.lastUsedAt) {
            oldestOffscreen = u;
          }
        } else if (!inView) {
          if (!oldestAny || u.lastUsedAt < oldestAny.lastUsedAt) {
            oldestAny = u;
          }
        }
      });

      const victim = oldestOffscreen || oldestAny;
      if (!victim) break;
      loadedUnits.delete(victim.id);
      totalLoadedExternalPhotos = Math.max(0, totalLoadedExternalPhotos - victim.photoCount);
    }
  }

  function hydrateArchiveUnit(unitId, arc) {
    if (!arc || !arc.slug || !Array.isArray(arc.locations)) return 0;
    if (loadedUnits.has(unitId)) {
      loadedUnits.get(unitId).lastUsedAt = Date.now();
      return 0;
    }
    const slug = arc.slug;
    loadedArchiveSlugs.add(slug);
    const rawLocations = arc.locations;
    const { locations: _dropLocations, ...arcMeta } = arc;
    if (!externalArchiveMeta.has(slug)) {
      externalArchiveMeta.set(slug, arcMeta);
    }
    if (!albumBySlug.has(slug)) {
      albumBySlug.set(slug, {
        slug,
        title: arcMeta.title || slug,
        shortTitle: arcMeta.shortTitle || slug,
        shortUrl: arcMeta.sourceUrl || '',
        center: arcMeta.center || [22.0, 5.0],
        zoom: arcMeta.zoom || 12,
        geolocatedCount: arcMeta.geolocatedCount || 0,
      });
    }
    if (!ARCHIVE_OPTIONS_META[slug]) {
      ARCHIVE_OPTIONS_META[slug] = {
        label: arcMeta.title || arcMeta.shortTitle || slug,
        badge: arcMeta.badge || slug.toUpperCase(),
        view: arcMeta.center ? [arcMeta.center[0], arcMeta.center[1], arcMeta.zoom || 12] : [22.0, 5.0, 2],
      };
    }

    const photos = [];
    const byCoord = new Map();
    const locations = [];
    const seenInUnit = new Set();

    for (let locIdx = 0; locIdx < rawLocations.length; locIdx++) {
      const loc = rawLocations[locIdx];
      const lat = loc[0];
      const lng = loc[1];
      const items = loc[2];
      if (!Array.isArray(items) || items.length === 0) continue;

      const n = items.length;
      const cosLat = Math.max(Math.cos(lat * DEG_TO_RAD), 0.2);

      for (let i = 0; i < n; i++) {
        const row = items[i];
        const pid = String(row[0]);
        if (seenInUnit.has(pid)) continue;
        seenInUnit.add(pid);

        const title = row[1] || pid;
        const yearLabel = row[2] || 'Undated';
        const year = row[3] != null ? row[3] : null;
        const notes = row[4] || '';
        const w = row[5] || 600;
        const h = row[6] || 450;
        const imgKey = row[7] != null && row[7] !== '' ? String(row[7]) : pid;
        const ruleKey = row[8] || null;
        const pageToken = row[9] || null;

        let displayLat = lat;
        let displayLng = lng;
        if (n > 1) {
          const angle = i * GOLDEN_ANGLE;
          const radiusDeg = 0.000095 * Math.sqrt(i + 1);
          displayLat = Math.round((lat + radiusDeg * Math.sin(angle)) * 1e7) / 1e7;
          displayLng = Math.round((lng + (radiusDeg * Math.cos(angle)) / cosLat) * 1e7) / 1e7;
        }

        const photo = new ExternalPhoto(
          slug,
          pid,
          title,
          notes,
          imgKey,
          year,
          yearLabel,
          w,
          h,
          lat,
          lng,
          displayLat,
          displayLng,
          n,
          i,
          ruleKey,
          pageToken
        );

        photos.push(photo);
        addPhotoToLocationIndex(byCoord, locations, photo);
      }
    }

    photos.sort((a, b) => (a.year || 9999) - (b.year || 9999));

    loadedUnits.set(unitId, {
      id: unitId,
      slug,
      photos,
      locations,
      byCoord,
      photoCount: photos.length,
      lastUsedAt: Date.now(),
    });
    totalLoadedExternalPhotos += photos.length;
    evictLruUnitsIfNeeded();
    return photos.length;
  }

  function getPhotoInfo(photo) {
    if (photo.info && typeof photo.info === 'object') {
      return photo.info;
    }
    if (photo.album === 'opensfhistory') {
      return {
        identifier: photo.catalogId,
        date: photo.yearLabel,
        coverage: photo.locationName,
        collection: 'OpenSFHistory — Western Neighborhoods Project',
        source: 'Courtesy of a Private Collector',
        publisher: 'Western Neighborhoods Project (501(c)(3) Nonprofit)',
        citation: `OpenSFHistory / ${photo.catalogId}`,
        rights: SF_RIGHTS,
        item_page_url: photo.albumPhotoUrl,
        original_image_url: photo.downloadUrl,
      };
    }
    const arc = externalArchiveMeta.get(photo.album);
    if (arc) {
      return {
        identifier: photo.catalogId,
        date: photo.yearLabel,
        coverage: photo.locationName,
        collection: arc.title,
        publisher: arc.publisher,
        citation: `${arc.shortTitle} / ${photo.catalogId}`,
        rights: arc.rights,
        item_page_url: photo.albumPhotoUrl,
        original_image_url: photo.fullUrl,
      };
    }
    return null;
  }

  function getGoogleMapsUrl(photo) {
    return (
      photo.googleMapsUrl ||
      `https://www.google.com/maps/search/?api=1&query=${photo.lat},${photo.lng}`
    );
  }

  function getStreetViewUrl(photo) {
    return (
      photo.streetViewUrl ||
      `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${photo.lat},${photo.lng}`
    );
  }

  const alignedPhotos = basePhotos.filter((p) => Boolean(p._alignment));

  const FEED_PAGE_SIZE = 24;
  let archivesStillLoading = 0;

  // Application State
  const state = {
    selectedAlbum: 'all',
    pinMode: 'all', // 'all' (individual photo pins when zoomed in) | 'landmark' (grouped coordinate pins)
    mapLayer: 'm', // 'm' (Road), 'y' (Hybrid), 's' (Satellite), 'p' (Terrain)
    selectedEra: 'all',
    alignedOnly: false,
    searchQuery: '',
    filteredPhotos: [...basePhotos],
    filteredLocations: [],
    filteredByCoord: new Map(),
    feedRenderLimit: FEED_PAGE_SIZE,
    selectedPhotoId: null,
    selectedPhoto: null,
    activeContextList: [],
    sidebarCollapsed: false,
    // Past-in-Present Street View Interactive State
    pipMode: 'pip', // 'pip' | 'wipe' | 'original'
    pipOpacity: 100, // 0..100
    pipWipe: 50, // 0..100
    pipFramed: false,
  };

  // DOM Elements
  const dom = {
    headerSummaryText: document.getElementById('header-summary-text'),
    albumFilterSelect: document.getElementById('album-filter-select'),
    allPinsCount: document.getElementById('all-pins-count'),
    landmarkPinsCount: document.getElementById('landmark-pins-count'),
    modeAllPinsBtn: document.getElementById('mode-all-pins-btn'),
    modeClusteredBtn: document.getElementById('mode-clustered-btn'),
    alignedFilterBtn: document.getElementById('aligned-filter-btn'),
    alignedCountBadge: document.getElementById('aligned-count-badge'),
    compareStreetviewBtn: document.getElementById('compare-streetview-btn'),
    randomPhotoBtn: document.getElementById('random-photo-btn'),
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),
    sidebarMobileCloseBtn: document.getElementById('sidebar-mobile-close-btn'),
    sidebarToggleBtn: document.getElementById('sidebar-toggle-btn'),
    sidebarToggleLabel: document.getElementById('sidebar-toggle-label'),
    searchInput: document.getElementById('search-input'),
    clearSearchBtn: document.getElementById('clear-search-btn'),
    eraPills: document.getElementById('era-pills'),
    visiblePhotoCount: document.getElementById('visible-photo-count'),
    regionJumpGroup: document.getElementById('region-jump-group'),
    photoFeed: document.getElementById('photo-feed'),
    layerBtns: document.querySelectorAll('.gmaps-layer-btn'),

    // Photo Inspector Modal
    modalBackdrop: document.getElementById('photo-inspector-backdrop'),
    modalFloatingCloseBtn: document.getElementById('modal-floating-close-btn'),
    modalCloseBtn: document.getElementById('inspector-close-btn'),
    modalPrevBtn: document.getElementById('modal-prev-btn'),
    modalNextBtn: document.getElementById('modal-next-btn'),
    inspectorMain: document.querySelector('.inspector-main'),
    inspectorStage: document.querySelector('.inspector-stage'),
    inspectorDetails: document.querySelector('.inspector-details'),
    stageCounterPill: document.getElementById('stage-counter-pill'),
    stageModeSwitcher: document.getElementById('stage-mode-switcher'),
    stageModePipBtn: document.getElementById('stage-mode-pip-btn'),
    stageModeWipeBtn: document.getElementById('stage-mode-wipe-btn'),
    stageModeOrigBtn: document.getElementById('stage-mode-orig-btn'),
    pipStageViewport: document.getElementById('pip-stage-viewport'),
    pipCanvas: document.getElementById('pip-canvas'),
    pipSvImg: document.getElementById('pip-sv-img'),
    pipInsetFrame: document.getElementById('pip-inset-frame'),
    pipInsetImg: document.getElementById('pip-inset-img'),
    pipWipeDivider: document.getElementById('pip-wipe-divider'),
    pipEraTagPast: document.getElementById('pip-era-tag-past'),
    pipEraTagNow: document.getElementById('pip-era-tag-now'),
    pipControlsDock: document.getElementById('pip-controls-dock'),
    pipSlider: document.getElementById('pip-slider'),
    pipSliderVal: document.getElementById('pip-slider-val'),
    pipPresetNowBtn: document.getElementById('pip-preset-now-btn'),
    pipPresetGhostBtn: document.getElementById('pip-preset-ghost-btn'),
    pipPresetThenBtn: document.getElementById('pip-preset-then-btn'),
    pipFrameToggleBtn: document.getElementById('pip-frame-toggle-btn'),
    inspectorImg: document.getElementById('inspector-img'),
    inspectorAlbumBadge: document.getElementById('inspector-album-badge'),
    inspectorYearBadge: document.getElementById('inspector-year-badge'),
    inspectorCatalogBadge: document.getElementById('inspector-catalog-badge'),
    inspectorTitle: document.getElementById('inspector-title'),
    inspectorAlignmentCard: document.getElementById('inspector-alignment-card'),
    inspectorAlignmentMetrics: document.getElementById('inspector-alignment-metrics'),
    inspectorMatchedPanoLink: document.getElementById('inspector-matched-pano-link'),
    inspectorNotes: document.getElementById('inspector-notes'),
    inspectorTaxonomy: document.getElementById('inspector-taxonomy'),
    inspectorJsonInfoSection: document.getElementById('inspector-json-info-section'),
    inspectorJsonTitle: document.getElementById('inspector-json-title'),
    inspectorJsonFields: document.getElementById('inspector-json-fields'),
    inspectorRawJsonDetails: document.getElementById('inspector-raw-json-details'),
    inspectorRawJsonPre: document.getElementById('inspector-raw-json-pre'),
    inspectorCoords: document.getElementById('inspector-coords'),
    inspectorLocationName: document.getElementById('inspector-location-name'),
    inspectorFilename: document.getElementById('inspector-filename'),
    inspectorDimensions: document.getElementById('inspector-dimensions'),
    inspectorColocatedCount: document.getElementById('inspector-colocated-count'),
    inspectorArchiveLinksRow: document.getElementById('inspector-archive-links-row'),
    inspectorItemPageLink: document.getElementById('inspector-item-page-link'),
    inspectorItemPageLabel: document.getElementById('inspector-item-page-label'),
    inspectorOriginalScanLink: document.getElementById('inspector-original-scan-link'),
    inspectorOriginalScanLabel: document.getElementById('inspector-original-scan-label'),
    inspectorStreetViewLink: document.getElementById('inspector-streetview-link'),
    inspectorGmapsLink: document.getElementById('inspector-gmaps-link'),
    inspectorGphotosRow: document.getElementById('inspector-gphotos-row'),
    inspectorGphotosLink: document.getElementById('inspector-gphotos-link'),
    inspectorGphotosLabel: document.getElementById('inspector-gphotos-label'),
    inspectorDownloadLink: document.getElementById('inspector-download-link'),
    filmstripBar: document.getElementById('inspector-filmstrip-bar'),
    filmstripLabel: document.getElementById('filmstrip-label'),
    filmstripTrack: document.getElementById('filmstrip-track'),
  };

  // Map instance & Layers
  let map = null;
  let googleTileLayer = null;
  let markersLayerGroup = null;
  let leaderLineLayer = null;
  const markerByPhotoId = new Map();
  let mapRenderRafId = null;
  let searchDebounceTimer = null;
  let feedObserver = null;
  const hasHoverSupport =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function isMobileViewport() {
    return window.innerWidth <= 768;
  }

  function updateSidebarToggleLabel() {
    if (!dom.sidebarToggleLabel) return;
    if (state.sidebarCollapsed) {
      dom.sidebarToggleLabel.textContent = `Search & List (${state.filteredPhotos.length.toLocaleString()})`;
    } else {
      dom.sidebarToggleLabel.textContent = 'Hide List';
    }
  }

  function setSidebarCollapsed(collapsed) {
    state.sidebarCollapsed = collapsed;
    if (dom.sidebar) {
      dom.sidebar.classList.toggle('collapsed', collapsed);
    }
    if (dom.sidebarBackdrop) {
      dom.sidebarBackdrop.classList.toggle('visible', !collapsed && isMobileViewport());
    }
    updateSidebarToggleLabel();
    if (map) {
      setTimeout(() => {
        map.invalidateSize();
      }, 280);
    }
  }

  // Era bucket helper
  function getEraKey(year) {
    if (!year) return 'unknown';
    if (year < 1900) return '1800s';
    if (year < 1920) return '1900s';
    if (year < 1940) return '1920s';
    if (year < 1960) return '1940s';
    if (year < 1980) return '1960s';
    return '1980s';
  }

  function getEraColor(year) {
    const era = getEraKey(year);
    switch (era) {
      case '1800s':
        return 'hsl(14, 78%, 48%)';
      case '1900s':
        return 'hsl(28, 84%, 46%)';
      case '1920s':
        return 'hsl(42, 88%, 42%)';
      case '1940s':
        return 'hsl(168, 68%, 36%)';
      case '1960s':
        return 'hsl(208, 78%, 46%)';
      case '1980s':
        return 'hsl(225, 65%, 48%)';
      default:
        return 'hsl(4, 82%, 56%)';
    }
  }

  // Build Google Maps SVG Pin HTML
  function createPinIcon(photo, isSelected, clusterCount, hasAlignment) {
    const fillColor = isSelected ? 'hsl(214, 89%, 52%)' : getEraColor(photo.year);
    const strokeColor = '#ffffff';
    const badgeHtml =
      clusterCount && clusterCount > 1
        ? `<span class="pin-cluster-badge">${clusterCount}</span>`
        : '';
    const alignedRingHtml = hasAlignment ? '<span class="pin-aligned-ring"></span>' : '';

    const html = `
      <div class="gmap-pin ${isSelected ? 'selected' : ''} ${hasAlignment ? 'has-alignment' : ''}" data-photo-id="${photo.id}">
        <svg viewBox="0 0 28 38" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M14 1.5C7.1 1.5 1.5 7.1 1.5 14C1.5 22.9 14 36.2 14 36.2C14 36.2 26.5 22.9 26.5 14C26.5 7.1 20.9 1.5 14 1.5Z"
            fill="${fillColor}"
            stroke="${strokeColor}"
            stroke-width="2"
          />
          <circle cx="14" cy="13.5" r="4.8" fill="#ffffff" />
        </svg>
        ${alignedRingHtml}
        ${badgeHtml}
      </div>
    `;

    return L.divIcon({
      className: 'gmap-pin-wrapper',
      html,
      iconSize: [28, 38],
      iconAnchor: [14, 37],
      tooltipAnchor: [0, -34],
    });
  }

  // Build Hover Tooltip Preview Card
  function createTooltipHtml(photo, clusterCount, hasAlignment) {
    const countLabel =
      clusterCount && clusterCount > 1 ? `${clusterCount} photos here` : photo.albumShortTitle || '';
    const codeLabel = photo.catalogId ? `#${escapeHtml(photo.catalogId)}` : '';
    const rightMeta = countLabel || codeLabel;
    const coverageLine =
      photo.info && photo.info.coverage
        ? `<div style="font-size: 0.68rem; color: var(--text-secondary);">${escapeHtml(photo.info.coverage)}</div>`
        : '';
    const alignedPill = hasAlignment
      ? `<span class="pin-tooltip-aligned-pill">Then &amp; Now Street View</span>`
      : '';

    return `
      <div class="pin-tooltip-card">
        <img class="pin-tooltip-img" src="${photo.thumbUrl}" alt="${escapeHtml(photo.title)}" loading="lazy" />
        ${alignedPill}
        <div class="pin-tooltip-meta">
          <span>${escapeHtml(photo.yearLabel)}</span>
          <span>${escapeHtml(rightMeta)}</span>
        </div>
        <div class="pin-tooltip-title">${escapeHtml(photo.title)}</div>
        ${coverageLine}
        <div class="pin-tooltip-hint">${hasAlignment ? 'Click for interactive Street View slider' : 'Click pin to view photo &amp; info'}</div>
      </div>
    `;
  }

  function formatClusterCount(n) {
    if (n >= 10000) return `${Math.round(n / 1000)}k`;
    if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    return String(n);
  }

  function createClusterIcon(photoCount, hasAlignment) {
    const sizeClass =
      photoCount >= 5000
        ? 'size-xl'
        : photoCount >= 500
          ? 'size-lg'
          : photoCount >= 50
            ? 'size-md'
            : 'size-sm';
    const dim =
      photoCount >= 5000 ? 54 : photoCount >= 500 ? 46 : photoCount >= 50 ? 40 : 34;
    const html = `<div class="map-cluster-bubble ${sizeClass}${hasAlignment ? ' has-alignment' : ''}">${formatClusterCount(photoCount)}</div>`;
    return L.divIcon({
      className: 'map-cluster-wrapper',
      html,
      iconSize: [dim, dim],
      iconAnchor: [dim / 2, dim / 2],
      tooltipAnchor: [0, -dim / 2 - 4],
    });
  }

  function createClusterTooltipHtml(photoCount, locationCount, minYear, maxYear, hasAlignment) {
    const yearSpan =
      minYear && maxYear
        ? minYear === maxYear
          ? `${minYear}`
          : `${minYear}–${maxYear}`
        : '';
    const subParts = [`${locationCount.toLocaleString()} locations`];
    if (yearSpan) subParts.push(yearSpan);
    const alignedLine = hasAlignment
      ? `<span class="pin-tooltip-aligned-pill">Includes Then &amp; Now Street View</span>`
      : '';
    return `
      <div class="cluster-tooltip-summary">
        ${alignedLine}
        <div class="cluster-tooltip-count">${photoCount.toLocaleString()} historical photos</div>
        <div class="cluster-tooltip-sub">${escapeHtml(subParts.join(' · '))}</div>
        <div class="cluster-tooltip-hint">Click cluster to zoom in</div>
      </div>
    `;
  }

  function scheduleMapRender() {
    if (mapRenderRafId != null) return;
    mapRenderRafId = requestAnimationFrame(() => {
      mapRenderRafId = null;
      renderMapPins();
    });
  }

  // Initialize Leaflet Map with Official Google Maps Tiles
  function initMap() {
    // Honor shared deep-link coordinates/zoom immediately on load
    const hasLinkCoords =
      pendingDeepLink &&
      Number.isFinite(pendingDeepLink.lat) &&
      Number.isFinite(pendingDeepLink.lng);
    const startCenter = hasLinkCoords
      ? [pendingDeepLink.lat, pendingDeepLink.lng]
      : isMobileViewport()
        ? [37.7749, -122.4194]
        : [22.0, 5.0];
    const startZoom = hasLinkCoords
      ? pendingDeepLink.zoom || (pendingDeepLink.photoId ? 16 : 13)
      : isMobileViewport()
        ? 11.5
        : 2;
    map = L.map('map', {
      center: startCenter,
      zoom: startZoom,
      minZoom: 2,
      zoomControl: false,
      zoomSnap: isMobileViewport() ? 0.25 : 1,
      zoomDelta: isMobileViewport() ? 0.5 : 1,
      tapTolerance: 22,
      inertiaDeceleration: 2400,
      bounceAtZoomLimits: false,
      preferCanvas: false,
    });

    L.control
      .zoom({
        position: 'bottomright',
      })
      .addTo(map);

    setGoogleTileLayer(state.mapLayer);

    leaderLineLayer = L.layerGroup().addTo(map);
    markersLayerGroup = L.layerGroup().addTo(map);

    map.on('moveend zoomend', () => {
      scheduleMapRender();
      scheduleLazyLoadForView(130);
      scheduleMobileNearbyRender(120);
      if (hasUserInteractedWithMap) {
        syncUrlWithCurrentView();
      }
    });

    map.on('movestart zoomstart', () => {
      hasUserInteractedWithMap = true;
    });

    map.on('click', () => {
      if (isMobileViewport()) {
        closeMobilePinPeek();
      }
    });
  }

  function setGoogleTileLayer(lyrsCode) {
    state.mapLayer = lyrsCode;
    if (googleTileLayer) {
      map.removeLayer(googleTileLayer);
    }
    const scaleParam = window.devicePixelRatio && window.devicePixelRatio > 1.25 ? '&scale=2' : '';
    googleTileLayer = L.tileLayer(
      `https://mt{s}.google.com/vt/lyrs=${lyrsCode}&x={x}&y={y}&z={z}${scaleParam}`,
      {
        subdomains: ['0', '1', '2', '3'],
        maxZoom: 21,
        attribution: '&copy; Google Maps · 272 Open Historical Archives (Global Atlas)',
      }
    ).addTo(map);

    dom.layerBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.layer === lyrsCode);
    });
    document.querySelectorAll('.mobile-layer-card').forEach((card) => {
      card.classList.toggle('active', card.dataset.layer === lyrsCode);
    });
  }

  function getAtlasTotalPhotos() {
    return basePhotos.length + manifestTotalPhotos;
  }

  function getAtlasTotalLocations() {
    return baseLocations.length + manifestTotalLocations;
  }

  function updateHeaderSummary() {
    const mobileSpinner = document.getElementById('mobile-loading-spinner');
    if (mobileSpinner) {
      mobileSpinner.hidden = !(loadingUnits.size > 0 || (!manifestLoaded && archivesStillLoading > 0));
    }
    scheduleMobileNearbyRender(160);
    if (!dom.headerSummaryText) return;
    const total = getAtlasTotalPhotos().toLocaleString();
    const archiveCount = albumBySlug.size;
    if (!manifestLoaded && archivesStillLoading > 0) {
      dom.headerSummaryText.textContent = `${total} Photos · Loading archive index…`;
    } else if (loadingUnits.size > 0) {
      dom.headerSummaryText.textContent = `${total} Photos · ${archiveCount} Open Archives · Loading ${loadingUnits.size}…`;
    } else {
      dom.headerSummaryText.textContent = `${total} Photos · ${archiveCount} Open Archives`;
    }
  }

  function updateAlbumCountBadges() {
    if (!dom.albumFilterSelect) return;
    let counts;
    let poolLen;
    if (state.alignedOnly) {
      counts = new Map();
      poolLen = alignedPhotos.length;
      for (let i = 0; i < alignedPhotos.length; i++) {
        const alb = alignedPhotos[i].album;
        counts.set(alb, (counts.get(alb) || 0) + 1);
      }
    } else {
      counts = albumPhotoCounts;
      poolLen = getAtlasTotalPhotos();
    }

    const opts = dom.albumFilterSelect.options;
    for (let i = 0; i < opts.length; i++) {
      const opt = opts[i];
      const slug = opt.value;
      const meta = ARCHIVE_OPTIONS_META[slug];
      const baseLabel = (meta && meta.label) || slug;
      if (slug === 'all') {
        const suffix = !manifestLoaded && archivesStillLoading > 0 ? '…' : '';
        opt.textContent = `${baseLabel} (${poolLen.toLocaleString()}${suffix})`;
      } else {
        const c = counts.get(slug) || 0;
        if (c === 0 && !manifestLoaded && EXTERNAL_ARCHIVE_SLUGS.has(slug) && !state.alignedOnly) {
          opt.textContent = `${baseLabel} (loading…)`;
        } else {
          opt.textContent = `${baseLabel} (${c.toLocaleString()})`;
        }
      }
    }
  }

  function flyToArchive(albumSlug, duration = 0.85) {
    if (!map) return;
    const meta = ARCHIVE_OPTIONS_META[albumSlug];
    if (albumSlug === 'all') {
      map.flyTo([22.0, 5.0], 2, { duration });
    } else if (meta && meta.view) {
      map.flyTo([meta.view[0], meta.view[1]], meta.view[2], { duration });
    } else {
      const alb = albumBySlug.get(albumSlug);
      if (alb && alb.center) {
        map.flyTo(alb.center, alb.zoom || 12, { duration });
      }
    }
  }

  function getAtlasFilteredCounts(album, era, alignedOnly, q, loadedPhotoCount, loadedLocCount) {
    if (alignedOnly || q) {
      return { photos: loadedPhotoCount, locs: loadedLocCount };
    }
    const eraIdx = era !== 'all' ? ERA_INDEX_MAP[era] : -1;
    if (album === 'all') {
      if (eraIdx >= 0) {
        return {
          photos: (baseEraCounts[eraIdx] || 0) + (manifestEraCounts[eraIdx] || 0),
          locs: loadedLocCount,
        };
      }
      return {
        photos: getAtlasTotalPhotos(),
        locs: getAtlasTotalLocations(),
      };
    }
    const mEntry = manifestBySlug.get(album);
    if (mEntry) {
      if (eraIdx >= 0) {
        const ec = Array.isArray(mEntry.eraCounts) ? mEntry.eraCounts[eraIdx] || 0 : loadedPhotoCount;
        return { photos: ec, locs: loadedLocCount };
      }
      return {
        photos: mEntry.geolocatedCount || loadedPhotoCount,
        locs: mEntry.uniqueLocationCount || loadedLocCount,
      };
    }
    return { photos: loadedPhotoCount, locs: loadedLocCount };
  }

  // Filter Photos based on Album, Search Query, Era & Then-and-Now Selection
  function applyFilters() {
    const q = state.searchQuery.trim().toLowerCase();
    const era = state.selectedEra;
    const album = state.selectedAlbum;
    const alignedOnly = state.alignedOnly;
    const isUnfiltered = !alignedOnly && album === 'all' && era === 'all' && !q;
    const isSingleUnfiltered = !alignedOnly && album !== 'all' && era === 'all' && !q;

    let filtered = [];
    let byCoord = new Map();
    let locations = [];

    if (isUnfiltered) {
      // Fast path: reuse pre-indexed baseLocations + loaded external unit locations without re-bucketing
      const vb = map && map.getZoom() >= LAZY_LOAD_MIN_ZOOM ? getCurrentPaddedBounds(0.1) : null;
      const inViewPhotos = [];
      const otherExternalPhotos = [];

      locations = baseLocations.slice();
      loadedUnits.forEach((u) => {
        for (let i = 0; i < u.locations.length; i++) {
          locations.push(u.locations[i]);
        }
        if (vb) {
          for (let i = 0; i < u.photos.length; i++) {
            const p = u.photos[i];
            if (
              p.lat >= vb.south &&
              p.lat <= vb.north &&
              (vb.spansWorld || (p.lng >= vb.west && p.lng <= vb.east))
            ) {
              inViewPhotos.push(p);
            } else {
              otherExternalPhotos.push(p);
            }
          }
        } else {
          for (let i = 0; i < u.photos.length; i++) {
            otherExternalPhotos.push(u.photos[i]);
          }
        }
      });

      if (vb && inViewPhotos.length > 0) {
        inViewPhotos.sort((a, b) => (a.year || 9999) - (b.year || 9999));
        // Show viewport-visible photos first in the sidebar feed, then base/other loaded photos
        filtered = inViewPhotos.concat(basePhotos, otherExternalPhotos);
      } else if (otherExternalPhotos.length > 0) {
        filtered = basePhotos.concat(otherExternalPhotos);
      } else {
        filtered = basePhotos;
      }
      byCoord = baseByCoord;
    } else if (isSingleUnfiltered && manifestBySlug.has(album)) {
      // Fast path for a single selected external archive: scan only its loaded shard(s)
      const slugUnits = unitsBySlug.get(album) || [];
      for (let ui = 0; ui < slugUnits.length; ui++) {
        const u = loadedUnits.get(slugUnits[ui].id);
        if (!u) continue;
        for (let i = 0; i < u.photos.length; i++) filtered.push(u.photos[i]);
        for (let i = 0; i < u.locations.length; i++) {
          const loc = u.locations[i];
          locations.push(loc);
          byCoord.set(loc.key, loc);
        }
      }
      if (slugUnits.length > 1 && filtered.length > 1) {
        filtered.sort((a, b) => (a.year || 9999) - (b.year || 9999));
      }
    } else {
      // Filtered scan across basePhotos + relevant loadedUnits
      const shouldScanBase = album === 'all' || !EXTERNAL_ARCHIVE_SLUGS.has(album);
      if (shouldScanBase) {
        for (let i = 0; i < basePhotos.length; i++) {
          const p = basePhotos[i];
          if (alignedOnly && !p._alignment) continue;
          if (album !== 'all' && p.album !== album) continue;
          if (era !== 'all' && getEraKey(p.year) !== era) continue;
          if (q && !getSearchText(p).includes(q)) continue;
          filtered.push(p);
          addPhotoToLocationIndex(byCoord, locations, p);
        }
      }
      if (!alignedOnly) {
        loadedUnits.forEach((u) => {
          if (album !== 'all' && u.slug !== album) return;
          const uPhotos = u.photos;
          for (let i = 0; i < uPhotos.length; i++) {
            const p = uPhotos[i];
            if (era !== 'all' && getEraKey(p.year) !== era) continue;
            if (q && !getSearchText(p).includes(q)) continue;
            filtered.push(p);
            addPhotoToLocationIndex(byCoord, locations, p);
          }
        });
      }
      if (filtered.length > 1) {
        filtered.sort((a, b) => (a.year || 9999) - (b.year || 9999));
      }
    }

    state.filteredPhotos = filtered;
    state.filteredByCoord = byCoord;
    state.filteredLocations = locations;

    state.feedRenderLimit = FEED_PAGE_SIZE;
    updateHeaderSummary();
    updateAlbumCountBadges();

    const displayCounts = getAtlasFilteredCounts(
      album,
      era,
      alignedOnly,
      q,
      filtered.length,
      locations.length
    );

    dom.allPinsCount.textContent = displayCounts.photos.toLocaleString();
    dom.landmarkPinsCount.textContent = displayCounts.locs.toLocaleString();
    dom.visiblePhotoCount.textContent = displayCounts.photos.toLocaleString();
    updateSidebarToggleLabel();

    renderMapPins();
    renderPhotoFeed();
    scheduleMobileNearbyRender(80);
  }

  function addSinglePhotoMarker(photo) {
    const isSelected = photo.id === state.selectedPhotoId;
    const hasAlignment = Boolean(photo._alignment);
    const lat = photo.displayLat || photo.lat;
    const lng = photo.displayLng || photo.lng;

    const marker = L.marker([lat, lng], {
      icon: createPinIcon(photo, isSelected, 1, hasAlignment),
      zIndexOffset: isSelected ? 1000 : hasAlignment ? 600 : 0,
    });

    if (hasHoverSupport) {
      marker.bindTooltip(() => createTooltipHtml(photo, 1, hasAlignment), {
        direction: 'top',
        className: 'pin-hover-tooltip',
        opacity: 1,
      });
    }

    marker.on('click', (ev) => {
      if (ev && ev.originalEvent) L.DomEvent.stopPropagation(ev.originalEvent);
      const colocated = getColocatedPhotos(photo);
      const list = colocated.length > 1 ? colocated : state.filteredPhotos;
      if (isMobileViewport()) {
        openMobilePinPeek(photo, list);
      } else {
        openPhotoModal(photo, list);
      }
    });

    marker.on('mouseover', () => {
      drawLeaderLine(photo);
    });

    marker.on('mouseout', () => {
      if (state.selectedPhotoId !== photo.id) {
        leaderLineLayer.clearLayers();
      }
    });

    marker.addTo(markersLayerGroup);
    markerByPhotoId.set(photo.id, marker);
  }

  function addLandmarkMarker(loc) {
    const groupPhotos = loc.photos;
    const selectedMatch =
      state.selectedPhotoId && groupPhotos.find((p) => p.id === state.selectedPhotoId);
    const leadPhoto = selectedMatch || loc.alignedPhoto || groupPhotos[0];
    const isSelected = Boolean(selectedMatch);

    const marker = L.marker([loc.lat, loc.lng], {
      icon: createPinIcon(leadPhoto, isSelected, groupPhotos.length, loc.hasAlignment),
      zIndexOffset:
        isSelected
          ? 1000
          : (loc.hasAlignment ? 600 : 0) + Math.min(groupPhotos.length * 4, 400),
    });

    if (hasHoverSupport) {
      marker.bindTooltip(
        () => createTooltipHtml(leadPhoto, groupPhotos.length, loc.hasAlignment),
        {
          direction: 'top',
          className: 'pin-hover-tooltip',
          opacity: 1,
        }
      );
    }

    marker.on('click', (ev) => {
      if (ev && ev.originalEvent) L.DomEvent.stopPropagation(ev.originalEvent);
      if (isMobileViewport()) {
        openMobilePinPeek(leadPhoto, groupPhotos);
      } else {
        openPhotoModal(leadPhoto, groupPhotos);
      }
    });

    marker.addTo(markersLayerGroup);
    for (let i = 0; i < groupPhotos.length; i++) {
      markerByPhotoId.set(groupPhotos[i].id, marker);
    }
  }

  // Render Viewport-Culled & Spatially Clustered Pins (merging loaded photos + unloaded overview cells)
  function renderMapPins() {
    if (!map || !markersLayerGroup) return;

    markersLayerGroup.clearLayers();
    leaderLineLayer.clearLayers();
    markerByPhotoId.clear();

    const bounds = map.getBounds().pad(0.25);
    const south = bounds.getSouth();
    const north = bounds.getNorth();
    const west = bounds.getWest();
    const east = bounds.getEast();
    const spansWorld = east - west >= 350;
    const zoom = map.getZoom();

    const locations = state.filteredLocations || [];
    const visibleLocs = [];
    let visiblePhotoCount = 0;
    for (let i = 0; i < locations.length; i++) {
      const loc = locations[i];
      if (
        loc.lat >= south &&
        loc.lat <= north &&
        (spansWorld || (loc.lng >= west && loc.lng <= east))
      ) {
        visibleLocs.push(loc);
        visiblePhotoCount += loc.photos.length;
      }
    }

    // Collect pre-aggregated overview summary cells for unloaded archives/shards
    const visibleOverview = [];
    const useOverview = !state.alignedOnly && !state.searchQuery.trim() && overviewCells.length > 0;
    if (useOverview) {
      const selAlbum = state.selectedAlbum;
      const eraIdx = state.selectedEra !== 'all' ? ERA_INDEX_MAP[state.selectedEra] : -1;
      for (let i = 0; i < overviewCells.length; i++) {
        const oc = overviewCells[i];
        if (loadedUnits.has(oc.unitId)) continue;
        if (selAlbum !== 'all' && oc.slug !== selAlbum) continue;
        if (oc.maxLat < south || oc.minLat > north) continue;
        if (!spansWorld && (oc.maxLng < west || oc.minLng > east)) continue;
        const cnt = eraIdx >= 0 ? oc.eraCounts[eraIdx] : oc.count;
        if (cnt <= 0) continue;
        visibleOverview.push({ oc, cnt });
      }
    }

    if (visibleLocs.length === 0 && visibleOverview.length === 0) return;

    const MAX_INDIVIDUAL_PINS = 240;
    const MAX_LANDMARK_PINS = 260;

    // 1. Individual photo pins when no unloaded overview cells overlap and viewport is light enough
    if (visibleOverview.length === 0 && state.pinMode === 'all' && visiblePhotoCount <= MAX_INDIVIDUAL_PINS) {
      for (let i = 0; i < visibleLocs.length; i++) {
        const photos = visibleLocs[i].photos;
        for (let j = 0; j < photos.length; j++) {
          addSinglePhotoMarker(photos[j]);
        }
      }
      return;
    }

    // 2. Landmark pins when no unloaded overview cells overlap and viewport has <= MAX_LANDMARK_PINS (or maxed zoom)
    if (visibleOverview.length === 0 && (visibleLocs.length <= MAX_LANDMARK_PINS || zoom >= 17)) {
      for (let i = 0; i < visibleLocs.length; i++) {
        addLandmarkMarker(visibleLocs[i]);
      }
      return;
    }

    // 3. Fast Web Mercator grid clustering combining loaded locations + unloaded overview summary cells
    const CELL_PX = 62;
    const scale = Math.pow(2, zoom);
    const cells = new Map();

    for (let i = 0; i < visibleLocs.length; i++) {
      const loc = visibleLocs[i];
      const cx = Math.floor((loc.wx * scale) / CELL_PX);
      const cy = Math.floor((loc.wy * scale) / CELL_PX);
      const cellKey = `${cx}:${cy}`;

      let cell = cells.get(cellKey);
      if (!cell) {
        cell = {
          locs: [],
          overviewCount: 0,
          locTotal: 0,
          photoCount: 0,
          sumLat: 0,
          sumLng: 0,
          minLat: loc.lat,
          maxLat: loc.lat,
          minLng: loc.lng,
          maxLng: loc.lng,
          hasAlignment: false,
          minYear: null,
          maxYear: null,
        };
        cells.set(cellKey, cell);
      }

      const w = loc.photos.length;
      cell.locs.push(loc);
      cell.locTotal += 1;
      cell.photoCount += w;
      cell.sumLat += loc.lat * w;
      cell.sumLng += loc.lng * w;
      if (loc.lat < cell.minLat) cell.minLat = loc.lat;
      if (loc.lat > cell.maxLat) cell.maxLat = loc.lat;
      if (loc.lng < cell.minLng) cell.minLng = loc.lng;
      if (loc.lng > cell.maxLng) cell.maxLng = loc.lng;
      if (loc.hasAlignment) cell.hasAlignment = true;
      if (loc.minYear !== null && (cell.minYear === null || loc.minYear < cell.minYear)) {
        cell.minYear = loc.minYear;
      }
      if (loc.maxYear !== null && (cell.maxYear === null || loc.maxYear > cell.maxYear)) {
        cell.maxYear = loc.maxYear;
      }
    }

    for (let i = 0; i < visibleOverview.length; i++) {
      const { oc, cnt } = visibleOverview[i];
      const cx = Math.floor((oc.wx * scale) / CELL_PX);
      const cy = Math.floor((oc.wy * scale) / CELL_PX);
      const cellKey = `${cx}:${cy}`;

      let cell = cells.get(cellKey);
      if (!cell) {
        cell = {
          locs: [],
          overviewCount: 0,
          locTotal: 0,
          photoCount: 0,
          sumLat: 0,
          sumLng: 0,
          minLat: oc.minLat,
          maxLat: oc.maxLat,
          minLng: oc.minLng,
          maxLng: oc.maxLng,
          hasAlignment: false,
          minYear: null,
          maxYear: null,
        };
        cells.set(cellKey, cell);
      }

      cell.overviewCount += 1;
      cell.locTotal += oc.locs;
      cell.photoCount += cnt;
      cell.sumLat += oc.lat * cnt;
      cell.sumLng += oc.lng * cnt;
      if (oc.minLat < cell.minLat) cell.minLat = oc.minLat;
      if (oc.maxLat > cell.maxLat) cell.maxLat = oc.maxLat;
      if (oc.minLng < cell.minLng) cell.minLng = oc.minLng;
      if (oc.maxLng > cell.maxLng) cell.maxLng = oc.maxLng;
      if (oc.minYear !== null && (cell.minYear === null || oc.minYear < cell.minYear)) {
        cell.minYear = oc.minYear;
      }
      if (oc.maxYear !== null && (cell.maxYear === null || oc.maxYear > cell.maxYear)) {
        cell.maxYear = oc.maxYear;
      }
    }

    cells.forEach((cell) => {
      if (cell.overviewCount === 0 && cell.locs.length === 1) {
        const onlyLoc = cell.locs[0];
        if (state.pinMode === 'all' && onlyLoc.photos.length === 1) {
          addSinglePhotoMarker(onlyLoc.photos[0]);
        } else {
          addLandmarkMarker(onlyLoc);
        }
        return;
      }

      const centerLat = cell.sumLat / cell.photoCount;
      const centerLng = cell.sumLng / cell.photoCount;
      const clusterMarker = L.marker([centerLat, centerLng], {
        icon: createClusterIcon(cell.photoCount, cell.hasAlignment),
        zIndexOffset:
          (cell.hasAlignment ? 500 : 100) +
          Math.min(Math.round(Math.log10(cell.photoCount + 1) * 40), 200),
      });

      if (hasHoverSupport) {
        clusterMarker.bindTooltip(
          () =>
            createClusterTooltipHtml(
              cell.photoCount,
              cell.locTotal,
              cell.minYear,
              cell.maxYear,
              cell.hasAlignment
            ),
          {
            direction: 'top',
            className: 'pin-hover-tooltip',
            opacity: 1,
          }
        );
      }

      clusterMarker.on('click', () => {
        const spanLat = cell.maxLat - cell.minLat;
        const spanLng = cell.maxLng - cell.minLng;
        const targetZoom =
          cell.overviewCount > 0
            ? Math.min(18, Math.max(map.getZoom() + 3, 11))
            : Math.min(18, map.getZoom() + 2);
        if (spanLat < 0.002 && spanLng < 0.002) {
          map.flyTo([centerLat, centerLng], targetZoom, { duration: 0.45 });
        } else {
          map.flyToBounds(
            [
              [cell.minLat, cell.minLng],
              [cell.maxLat, cell.maxLng],
            ],
            {
              padding: [64, 64],
              maxZoom: Math.min(18, Math.max(map.getZoom() + 3, 15)),
              duration: 0.45,
            }
          );
        }
      });

      clusterMarker.addTo(markersLayerGroup);
    });
  }

  // Draw a subtle dashed connector line from the spiral-offset pin to its exact GPS anchor
  function drawLeaderLine(photo) {
    leaderLineLayer.clearLayers();
    if (
      state.pinMode === 'all' &&
      photo.displayLat &&
      (photo.displayLat !== photo.lat || photo.displayLng !== photo.lng)
    ) {
      L.polyline(
        [
          [photo.lat, photo.lng],
          [photo.displayLat, photo.displayLng],
        ],
        {
          color: 'hsl(214, 89%, 52%)',
          weight: 2,
          dashArray: '4, 4',
          opacity: 0.85,
        }
      ).addTo(leaderLineLayer);

      L.circleMarker([photo.lat, photo.lng], {
        radius: 4,
        color: '#ffffff',
        weight: 1.5,
        fillColor: 'hsl(214, 89%, 52%)',
        fillOpacity: 1,
      }).addTo(leaderLineLayer);
    }
  }

  // Render Left Sidebar Photo Feed (Paginated for instant rendering across 52,000+ photos)
  function renderPhotoFeed(appendOnly = false) {
    if (feedObserver) {
      feedObserver.disconnect();
      feedObserver = null;
    }

    if (!appendOnly) {
      dom.photoFeed.innerHTML = '';
    } else {
      const oldBtn = dom.photoFeed.querySelector('.feed-load-more-btn');
      if (oldBtn) oldBtn.remove();
    }

    if (state.filteredPhotos.length === 0) {
      const isFetchingSelected =
        loadingUnits.size > 0 ||
        pendingUnitQueue.length > 0 ||
        (!manifestLoaded && state.selectedAlbum !== 'all' && EXTERNAL_ARCHIVE_SLUGS.has(state.selectedAlbum));
      const msg = isFetchingSelected
        ? 'Loading historical archive photos…'
        : 'No geolocated photos match your current filter.';
      dom.photoFeed.innerHTML = `
        <div style="padding: 32px 16px; text-align: center; color: var(--text-muted); font-size: 0.85rem;">
          ${msg}
        </div>
      `;
      return;
    }

    const startIdx = appendOnly
      ? Math.max(0, state.feedRenderLimit - FEED_PAGE_SIZE)
      : 0;
    const endIdx = Math.min(state.feedRenderLimit, state.filteredPhotos.length);
    const slice = state.filteredPhotos.slice(startIdx, endIdx);

    const fragment = document.createDocumentFragment();

    slice.forEach((photo) => {
      const card = document.createElement('article');
      card.className = `photo-card ${photo.id === state.selectedPhotoId ? 'selected' : ''}`;
      card.dataset.photoId = photo.id;
      card.setAttribute('role', 'listitem');

      const colocatedCount = photo.locationCount || 1;
      const colocatedBadge =
        colocatedCount > 1
          ? `<span class="colocated-tag" title="${colocatedCount} photos share this exact GPS coordinate">${colocatedCount} at spot</span>`
          : `<span>${escapeHtml(photo.locationName || `${photo.lat.toFixed(4)}, ${photo.lng.toFixed(4)}`)}</span>`;

      const optMeta = ARCHIVE_OPTIONS_META[photo.album];
      const albumBadgeClass = photo.album === 'menlo-park' ? '' : escapeHtml(photo.album || '');
      const albumBadgeLabel = (optMeta && optMeta.badge) || 'ARCHIVE';

      const alignedCardBadge = photo._alignment
        ? '<span class="photo-card-aligned-badge" title="Interactive Past-in-Present Street View alignment available">THEN &amp; NOW</span>'
        : '';

      card.innerHTML = `
        <div class="photo-card-thumb-wrap">
          <img
            class="photo-card-thumb"
            src="${photo.thumbUrl}"
            alt="${escapeHtml(photo.title)}"
            loading="lazy"
          />
          <span class="photo-card-album-badge ${albumBadgeClass}">${albumBadgeLabel}</span>
          ${alignedCardBadge}
          <span class="photo-card-year-badge">${escapeHtml(photo.yearLabel)}</span>
        </div>
        <div class="photo-card-body">
          <div>
            <h3 class="photo-card-title">${escapeHtml(photo.title)}</h3>
            ${
              photo.notes
                ? `<p class="photo-card-notes">${escapeHtml(photo.notes)}</p>`
                : ''
            }
          </div>
          <div class="photo-card-meta">
            ${
              photo.catalogId
                ? `<span class="catalog-tag">#${escapeHtml(photo.catalogId)}</span>`
                : '<span></span>'
            }
            ${colocatedBadge}
          </div>
        </div>
      `;

      card.addEventListener('mouseenter', () => {
        highlightPinOnMap(photo, true);
      });

      card.addEventListener('mouseleave', () => {
        highlightPinOnMap(photo, false);
      });

      card.addEventListener('click', () => {
        focusPhotoOnMapAndOpen(photo);
      });

      fragment.appendChild(card);
    });

    if (endIdx < state.filteredPhotos.length) {
      const remaining = state.filteredPhotos.length - endIdx;
      const loadMoreBtn = document.createElement('button');
      loadMoreBtn.type = 'button';
      loadMoreBtn.className = 'feed-load-more-btn';
      loadMoreBtn.textContent = `Show More Photos (${remaining.toLocaleString()} remaining)`;
      loadMoreBtn.addEventListener('click', () => {
        state.feedRenderLimit += FEED_PAGE_SIZE;
        renderPhotoFeed(true);
      });
      fragment.appendChild(loadMoreBtn);

      if ('IntersectionObserver' in window) {
        feedObserver = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              state.feedRenderLimit += FEED_PAGE_SIZE;
              renderPhotoFeed(true);
            }
          },
          { root: dom.photoFeed, rootMargin: '240px' }
        );
        setTimeout(() => {
          if (feedObserver && loadMoreBtn.isConnected) {
            feedObserver.observe(loadMoreBtn);
          }
        }, 50);
      }
    }

    dom.photoFeed.appendChild(fragment);
  }

  function highlightPinOnMap(photo, isHovered) {
    const marker = markerByPhotoId.get(photo.id);
    if (!marker) return;
    const el = marker.getElement();
    if (!el) return;
    const pin = el.querySelector('.gmap-pin');
    if (pin) {
      pin.classList.toggle('hovered', isHovered);
    }
    if (isHovered) {
      drawLeaderLine(photo);
    } else if (state.selectedPhotoId !== photo.id) {
      leaderLineLayer.clearLayers();
    }
  }

  function focusPhotoOnMapAndOpen(photo) {
    if (isMobileViewport() && !state.sidebarCollapsed) {
      setSidebarCollapsed(true);
    }
    const targetLat = state.pinMode === 'all' ? photo.displayLat || photo.lat : photo.lat;
    const targetLng = state.pinMode === 'all' ? photo.displayLng || photo.lng : photo.lng;
    const targetZoom = Math.max(map.getZoom(), 17);

    map.flyTo([targetLat, targetLng], targetZoom, {
      duration: 0.65,
    });

    if (state.alignedOnly) {
      openPhotoModal(photo, state.filteredPhotos, 'pip');
      return;
    }

    const loc = state.filteredByCoord.get(`${photo.lat},${photo.lng}`);
    const colocated = loc ? loc.photos : [photo];
    openPhotoModal(photo, colocated.length > 1 ? colocated : state.filteredPhotos);
  }

  // Render JSON Info Blob / Archival Metadata inside Modal
  function renderJsonInfoPanel(photo) {
    const info = getPhotoInfo(photo);
    if (!info || typeof info !== 'object') {
      dom.inspectorTaxonomy.style.display = 'none';
      dom.inspectorTaxonomy.innerHTML = '';
      dom.inspectorJsonInfoSection.style.display = 'none';
      dom.inspectorJsonFields.innerHTML = '';
      dom.inspectorArchiveLinksRow.style.display = 'none';
      return;
    }

    const isExternalArchive = EXTERNAL_ARCHIVE_SLUGS.has(photo.album);
    if (dom.inspectorJsonTitle) {
      dom.inspectorJsonTitle.textContent = isExternalArchive
        ? `${photo.albumShortTitle || 'Archive'} Metadata & Attribution`
        : 'Archival Metadata (from Google Photos Info JSON)';
    }

    // 1. Render Interactive Tags & Subjects Chips
    const tags = Array.isArray(info.tags) ? info.tags.filter(Boolean) : [];
    const subjects = Array.isArray(info.subjects) ? info.subjects.filter(Boolean) : [];

    if (tags.length > 0 || subjects.length > 0) {
      dom.inspectorTaxonomy.style.display = 'flex';
      dom.inspectorTaxonomy.innerHTML = '';

      if (tags.length > 0) {
        const group = document.createElement('div');
        group.className = 'tax-group';
        group.innerHTML = `<span class="tax-label">Tags:</span>`;
        tags.forEach((tag) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tax-chip';
          btn.title = `Filter map to tag "${tag}"`;
          btn.textContent = tag;
          btn.addEventListener('click', () => {
            filterByTermFromModal(tag);
          });
          group.appendChild(btn);
        });
        dom.inspectorTaxonomy.appendChild(group);
      }

      if (subjects.length > 0) {
        const group = document.createElement('div');
        group.className = 'tax-group';
        group.innerHTML = `<span class="tax-label">Subjects:</span>`;
        subjects.forEach((subj) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tax-chip';
          btn.title = `Filter map to subject "${subj}"`;
          btn.textContent = subj;
          btn.addEventListener('click', () => {
            filterByTermFromModal(subj);
          });
          group.appendChild(btn);
        });
        dom.inspectorTaxonomy.appendChild(group);
      }
    } else {
      dom.inspectorTaxonomy.style.display = 'none';
      dom.inspectorTaxonomy.innerHTML = '';
    }

    // 2. Render Structured JSON Fields
    const fieldDefinitions = [
      { key: 'identifier', label: 'Identifier' },
      { key: 'date', label: 'Date' },
      { key: 'year_confidence', label: 'Year Confidence' },
      { key: 'how_year_was_determined', label: 'How Year Was Determined' },
      { key: 'coverage', label: 'Coverage / Place' },
      { key: 'location_confidence', label: 'Location Confidence' },
      { key: 'how_location_was_determined', label: 'How Location Was Determined' },
      { key: 'creator', label: 'Creator' },
      { key: 'source', label: 'Source / Donor' },
      { key: 'collection', label: 'Collection' },
      { key: 'publisher', label: 'Publisher' },
      { key: 'relation', label: 'Relation' },
      { key: 'type', label: 'Record Type' },
      { key: 'item_type', label: 'Item Type' },
      { key: 'original_format', label: 'Original Format' },
      { key: 'format', label: 'Format' },
      { key: 'physical_dimensions', label: 'Physical Size' },
      {
        key: 'dimensions',
        label: 'Scan Dimensions',
        format: (val) =>
          val && typeof val === 'object'
            ? val.display || `${val.width || '?'} × ${val.height || '?'}`
            : String(val),
      },
      { key: 'item_id', label: 'Catalog Item ID' },
      { key: 'page', label: 'Catalog Page' },
      {
        key: 'file_index',
        label: 'File Index',
        format: (val, obj) => (obj.file_count ? `${val} of ${obj.file_count}` : String(val)),
      },
      { key: 'language', label: 'Language' },
      { key: 'rights', label: 'Rights / Usage' },
      { key: 'citation', label: 'Citation' },
      {
        key: 'item_page_url',
        label: 'Catalog URL',
        isUrl: true,
      },
      {
        key: 'original_image_url',
        label: 'Original Image',
        isUrl: true,
      },
    ];

    const handledKeys = new Set([
      'title',
      'description',
      'tags',
      'subjects',
      'file_count',
      'square_thumbnail_url',
      ...fieldDefinitions.map((f) => f.key),
    ]);

    const rowsHtml = [];
    fieldDefinitions.forEach((def) => {
      const rawVal = info[def.key];
      if (rawVal === undefined || rawVal === null || rawVal === '') return;
      const displayVal = def.format ? def.format(rawVal, info) : String(rawVal);
      if (!displayVal) return;

      const valueHtml = def.isUrl
        ? `<a href="${escapeHtml(displayVal)}" target="_blank" rel="noopener noreferrer">${escapeHtml(displayVal)} ↗</a>`
        : escapeHtml(displayVal);

      rowsHtml.push(`
        <div class="json-field-row">
          <div class="json-field-key">${escapeHtml(def.label)}</div>
          <div class="json-field-val">${valueHtml}</div>
        </div>
      `);
    });

    // Include any additional custom keys from the JSON blob
    Object.keys(info).forEach((k) => {
      if (handledKeys.has(k)) return;
      const val = info[k];
      if (val === undefined || val === null || val === '') return;
      const strVal = typeof val === 'object' ? JSON.stringify(val) : String(val);
      rowsHtml.push(`
        <div class="json-field-row">
          <div class="json-field-key">${escapeHtml(k)}</div>
          <div class="json-field-val">${escapeHtml(strVal)}</div>
        </div>
      `);
    });

    dom.inspectorJsonFields.innerHTML = rowsHtml.join('');
    dom.inspectorRawJsonDetails.open = false;
    dom.inspectorRawJsonPre.textContent = JSON.stringify(info, null, 2);
    dom.inspectorJsonInfoSection.style.display = 'block';

    // 3. External Archive Action Buttons (item_page_url & original_image_url)
    if (dom.inspectorItemPageLabel) {
      dom.inspectorItemPageLabel.textContent = getArchivePageLabel(photo.album);
    }
    if (dom.inspectorOriginalScanLabel) {
      dom.inspectorOriginalScanLabel.textContent = getArchiveScanLabel(photo.album);
    }

    if (info.item_page_url || info.original_image_url) {
      dom.inspectorArchiveLinksRow.style.display = 'grid';
      if (info.item_page_url) {
        dom.inspectorItemPageLink.href = info.item_page_url;
        dom.inspectorItemPageLink.style.display = 'inline-flex';
      } else {
        dom.inspectorItemPageLink.style.display = 'none';
      }
      if (info.original_image_url) {
        dom.inspectorOriginalScanLink.href = info.original_image_url;
        dom.inspectorOriginalScanLink.style.display = 'inline-flex';
      } else {
        dom.inspectorOriginalScanLink.style.display = 'none';
      }
    } else {
      dom.inspectorArchiveLinksRow.style.display = 'none';
    }
  }

  function filterByTermFromModal(term) {
    closePhotoModal();
    state.searchQuery = term;
    dom.searchInput.value = term;
    dom.clearSearchBtn.classList.add('visible');
    applyFilters();
  }

  // Synchronize Past-in-Present Opacity / Split Wipe Stage UI
  function syncPipVisuals() {
    const activePhoto = state.selectedPhoto;
    const al = activePhoto && activePhoto._alignment;
    if (!al || !dom.pipStageViewport) {
      if (dom.stageModeSwitcher) dom.stageModeSwitcher.hidden = true;
      if (dom.pipStageViewport) dom.pipStageViewport.hidden = true;
      if (dom.pipControlsDock) dom.pipControlsDock.hidden = true;
      if (dom.inspectorImg) dom.inspectorImg.hidden = false;
      if (dom.inspectorStage) dom.inspectorStage.classList.remove('has-alignment');
      return;
    }

    dom.inspectorStage.classList.add('has-alignment');
    dom.stageModeSwitcher.hidden = false;

    const mode = state.pipMode;
    [
      [dom.stageModePipBtn, 'pip'],
      [dom.stageModeWipeBtn, 'wipe'],
      [dom.stageModeOrigBtn, 'original'],
    ].forEach(([btn, m]) => {
      if (!btn) return;
      const isAct = mode === m;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    if (mode === 'original') {
      dom.pipStageViewport.hidden = true;
      dom.pipControlsDock.hidden = true;
      dom.inspectorImg.hidden = false;
      return;
    }

    dom.inspectorImg.hidden = true;
    dom.pipStageViewport.hidden = false;
    dom.pipControlsDock.hidden = false;

    dom.pipInsetFrame.classList.toggle('framed', state.pipFramed);
    if (dom.pipFrameToggleBtn) {
      dom.pipFrameToggleBtn.setAttribute('aria-pressed', state.pipFramed ? 'true' : 'false');
      dom.pipFrameToggleBtn.classList.toggle('active', state.pipFramed);
    }

    const isWipe = mode === 'wipe';
    dom.pipCanvas.classList.toggle('wipe-mode', isWipe);
    dom.pipWipeDivider.hidden = !isWipe;

    if (isWipe) {
      const wVal = Math.max(0, Math.min(100, state.pipWipe));
      dom.pipInsetImg.style.opacity = '1';
      dom.pipCanvas.style.setProperty('--wipe-frac', (wVal / 100).toFixed(4));
      dom.pipCanvas.style.setProperty('--wipe-pct', `${wVal.toFixed(2)}%`);
      dom.pipWipeDivider.setAttribute('aria-valuenow', String(Math.round(wVal)));
      dom.pipSlider.value = String(Math.round(wVal));
      dom.pipSliderVal.textContent = `${Math.round(wVal)}%`;
      dom.pipPresetNowBtn.classList.toggle('active', Math.round(wVal) === 0);
      dom.pipPresetGhostBtn.classList.toggle('active', Math.round(wVal) === 50);
      dom.pipPresetGhostBtn.textContent = '50%';
      dom.pipPresetThenBtn.classList.toggle('active', Math.round(wVal) === 100);
    } else {
      const oVal = Math.max(0, Math.min(100, state.pipOpacity));
      dom.pipInsetImg.style.opacity = (oVal / 100).toFixed(3);
      dom.pipSlider.value = String(Math.round(oVal));
      dom.pipSliderVal.textContent = `${Math.round(oVal)}%`;
      dom.pipPresetNowBtn.classList.toggle('active', Math.round(oVal) === 0);
      dom.pipPresetGhostBtn.classList.toggle('active', Math.round(oVal) === 55);
      dom.pipPresetGhostBtn.textContent = '55%';
      dom.pipPresetThenBtn.classList.toggle('active', Math.round(oVal) === 100);
    }
  }

  // Open Photo Lightbox / Detail Inspector Modal
  function openPhotoModal(photo, contextList, preferredPipMode) {
    const prevPhoto = state.selectedPhoto;
    state.selectedPhoto = photo;
    state.selectedPhotoId = photo.id;
    state.activeContextList =
      contextList && contextList.length > 0 ? contextList : state.filteredPhotos;
    syncUrlForPhoto(photo, preferredPipMode || (photo._alignment ? state.pipMode : null));

    const currentIndex = state.activeContextList.findIndex((p) => p.id === photo.id);
    const totalInContext = state.activeContextList.length;

    dom.stageCounterPill.textContent = `${(currentIndex >= 0 ? currentIndex + 1 : 1).toLocaleString()} / ${totalInContext.toLocaleString()}`;

    // Load preview image immediately at high priority, then upgrade to high-res
    const previewUrl = photo.previewUrl || photo.fullUrl;
    const fullUrl = photo.fullUrl;
    const thumbUrl = photo.thumbUrl;
    dom.inspectorImg.classList.remove('zoomed');
    dom.inspectorImg.fetchPriority = 'high';
    const triedUrls = new Set([previewUrl]);
    dom.inspectorImg.onerror = () => {
      if (state.selectedPhotoId !== photo.id) return;
      if (fullUrl && !triedUrls.has(fullUrl)) {
        triedUrls.add(fullUrl);
        dom.inspectorImg.src = fullUrl;
      } else if (thumbUrl && !triedUrls.has(thumbUrl)) {
        triedUrls.add(thumbUrl);
        dom.inspectorImg.src = thumbUrl;
      } else {
        dom.inspectorImg.onerror = null;
      }
    };
    dom.inspectorImg.src = previewUrl;
    dom.inspectorImg.alt = photo.title;

    if (fullUrl && fullUrl !== previewUrl) {
      const hiRes = new Image();
      hiRes.onload = () => {
        if (state.selectedPhotoId === photo.id) {
          dom.inspectorImg.src = fullUrl;
        }
      };
      hiRes.src = fullUrl;
    }

    // Configure Past-in-Present Street View stage if this landmark is aligned
    const al = photo._alignment;
    if (al) {
      if (preferredPipMode) {
        state.pipMode = preferredPipMode;
      } else if (!prevPhoto || !prevPhoto._alignment || state.pipMode === 'original') {
        state.pipMode = 'pip';
      }
      const svSrc = dataUrl(al.svImage);
      if (dom.pipSvImg.getAttribute('src') !== svSrc) {
        dom.pipSvImg.src = svSrc;
      }
      dom.pipInsetImg.src = dataUrl(al.insetImage);
      dom.pipCanvas.style.setProperty('--inset-left', `${al.rectPct.left}%`);
      dom.pipCanvas.style.setProperty('--inset-top', `${al.rectPct.top}%`);
      dom.pipCanvas.style.setProperty('--inset-width', `${al.rectPct.width}%`);
      dom.pipCanvas.style.setProperty('--inset-height', `${al.rectPct.height}%`);
      if (dom.pipEraTagPast) dom.pipEraTagPast.textContent = al.historicalLabel || photo.yearLabel;
      if (dom.pipEraTagNow) dom.pipEraTagNow.textContent = al.modernLabel || 'Street View';

      if (dom.inspectorAlignmentCard) {
        dom.inspectorAlignmentCard.style.display = 'block';
        dom.inspectorAlignmentMetrics.textContent = `${al.inliers} LoFTR inliers · ${al.reprojErrorPx} px`;
        dom.inspectorMatchedPanoLink.href = al.streetViewPanoUrl;
      }
    } else if (dom.inspectorAlignmentCard) {
      dom.inspectorAlignmentCard.style.display = 'none';
    }
    syncPipVisuals();

    // Album Badge
    if (dom.inspectorAlbumBadge) {
      dom.inspectorAlbumBadge.textContent = photo.albumShortTitle || 'Archive';
      dom.inspectorAlbumBadge.className = `badge-album${photo.album && photo.album !== 'menlo-park' ? ` ${photo.album}` : ''}`;
    }

    // Year & Catalog Badges
    dom.inspectorYearBadge.textContent = photo.yearLabel;
    if (photo.catalogId) {
      dom.inspectorCatalogBadge.textContent = `#${photo.catalogId}`;
      dom.inspectorCatalogBadge.style.display = 'inline-flex';
    } else {
      dom.inspectorCatalogBadge.style.display = 'none';
    }

    dom.inspectorTitle.textContent = photo.title;

    if (photo.notes) {
      dom.inspectorNotes.textContent = photo.notes;
      dom.inspectorNotes.style.display = 'block';
    } else {
      dom.inspectorNotes.style.display = 'none';
    }

    // Render JSON Info Blob / OpenSFHistory Attribution section
    renderJsonInfoPanel(photo);

    const info = getPhotoInfo(photo);
    dom.inspectorCoords.textContent = `${photo.lat.toFixed(6)}, ${photo.lng.toFixed(6)}`;
    if (dom.inspectorLocationName) {
      dom.inspectorLocationName.textContent =
        (info && info.coverage) || photo.locationName || 'Historical Archive';
    }
    dom.inspectorFilename.textContent = photo.filename || 'Archival Scan';
    dom.inspectorDimensions.textContent =
      info && info.dimensions && info.dimensions.display
        ? `${info.dimensions.display} px`
        : photo.width && photo.height
          ? `${photo.width} × ${photo.height} px`
          : 'Original Scan';

    // All photos at this exact coordinate (O(1) lookup via shared location cache)
    const colocated = getColocatedPhotos(photo);
    dom.inspectorColocatedCount.textContent =
      colocated.length === 1
        ? '1 photo at this spot'
        : `${colocated.length.toLocaleString()} photos at this spot`;

    // External Action Links
    dom.inspectorStreetViewLink.href = (al && al.streetViewPanoUrl) || getStreetViewUrl(photo);
    dom.inspectorGmapsLink.href = getGoogleMapsUrl(photo);
    const isExtArchive = EXTERNAL_ARCHIVE_SLUGS.has(photo.album);
    if (dom.inspectorGphotosRow) {
      dom.inspectorGphotosRow.style.display = isExtArchive ? 'none' : 'grid';
    }
    dom.inspectorGphotosLink.href = photo.albumPhotoUrl || photo.albumShortUrl;
    if (dom.inspectorGphotosLabel) {
      dom.inspectorGphotosLabel.textContent = isExtArchive
        ? getArchivePageLabel(photo.album)
        : 'View in Google Photos ↗';
    }
    dom.inspectorDownloadLink.href =
      (info && info.original_image_url) || photo.downloadUrl || photo.fullUrl;

    // Render Co-Located or Aligned Showcase Filmstrip
    renderModalFilmstrip(photo, colocated);

    // Show Modal and reset scroll position to top
    dom.modalBackdrop.classList.add('open');
    if (dom.inspectorMain) dom.inspectorMain.scrollTop = 0;
    if (dom.inspectorDetails) dom.inspectorDetails.scrollTop = 0;

    // Update active state on sidebar & pins
    updateSelectedVisualState(photo);
  }

  function renderModalFilmstrip(activePhoto, colocatedList) {
    dom.filmstripTrack.innerHTML = '';

    const isAlignedShowcase =
      state.activeContextList.length > 1 &&
      state.activeContextList.every((p) => Boolean(p._alignment));

    const fullList = isAlignedShowcase
      ? state.activeContextList
      : colocatedList.length > 1
        ? colocatedList
        : state.activeContextList;

    // Keep filmstrip snappy even at dense SF intersections with 200+ co-located photos
    const MAX_FILMSTRIP = 80;
    let sliceStart = 0;
    if (fullList.length > MAX_FILMSTRIP) {
      const activeIdx = fullList.findIndex((p) => p.id === activePhoto.id);
      if (activeIdx >= 0) {
        sliceStart = Math.max(
          0,
          Math.min(activeIdx - Math.floor(MAX_FILMSTRIP / 2), fullList.length - MAX_FILMSTRIP)
        );
      }
    }
    const listToShow = fullList.slice(sliceStart, sliceStart + MAX_FILMSTRIP);

    dom.filmstripLabel.textContent = isAlignedShowcase
      ? `Then & Now Landmarks (${fullList.length}):`
      : colocatedList.length > 1
        ? `At this exact location (${colocatedList.length.toLocaleString()}):`
        : `Nearby in list (${fullList.length.toLocaleString()}):`;

    listToShow.forEach((p) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = `filmstrip-item ${p.id === activePhoto.id ? 'active' : ''} ${p._alignment ? 'has-alignment' : ''}`;
      item.title = `${p.title} (${p.yearLabel})${p._alignment ? ' · Then & Now Street View' : ''}`;
      item.innerHTML = `
        <img src="${p.thumbUrl}" alt="${escapeHtml(p.title)}" loading="lazy" />
        <span class="filmstrip-year">${escapeHtml(String(p.year || p.yearLabel).slice(0, 6))}</span>
      `;
      item.addEventListener('click', () => {
        openPhotoModal(p, fullList);
        if (map) {
          const targetLat = state.pinMode === 'all' ? p.displayLat || p.lat : p.lat;
          const targetLng = state.pinMode === 'all' ? p.displayLng || p.lng : p.lng;
          map.panTo([targetLat, targetLng], { animate: true });
        }
      });
      dom.filmstripTrack.appendChild(item);
    });

    requestAnimationFrame(() => {
      const activeThumb = dom.filmstripTrack.querySelector('.filmstrip-item.active');
      if (activeThumb) {
        activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });
  }

  function closePhotoModal() {
    dom.modalBackdrop.classList.remove('open');
    dom.inspectorImg.classList.remove('zoomed');
    if (!mobilePeekPhoto) {
      syncUrlWithCurrentView(true);
    } else {
      syncUrlForPhoto(mobilePeekPhoto, null);
    }
  }

  function stepModalPhoto(delta) {
    if (!state.activeContextList.length || !state.selectedPhotoId) return;
    const idx = state.activeContextList.findIndex((p) => p.id === state.selectedPhotoId);
    const nextIdx = (idx + delta + state.activeContextList.length) % state.activeContextList.length;
    const nextPhoto = state.activeContextList[nextIdx];
    if (nextPhoto) {
      openPhotoModal(nextPhoto, state.activeContextList);
      const targetLat =
        state.pinMode === 'all' ? nextPhoto.displayLat || nextPhoto.lat : nextPhoto.lat;
      const targetLng =
        state.pinMode === 'all' ? nextPhoto.displayLng || nextPhoto.lng : nextPhoto.lng;
      map.panTo([targetLat, targetLng], { animate: true });
    }
  }

  function updateSelectedVisualState(photo) {
    dom.photoFeed.querySelectorAll('.photo-card').forEach((card) => {
      const isMatch = card.dataset.photoId === photo.id;
      card.classList.toggle('selected', isMatch);
      if (isMatch) {
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    document.querySelectorAll('.gmap-pin').forEach((pinEl) => {
      pinEl.classList.toggle('selected', pinEl.dataset.photoId === photo.id);
    });

    drawLeaderLine(photo);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Event Listeners
  function bindEvents() {
    // Archive Collection Filter Dropdown
    if (dom.albumFilterSelect) {
      dom.albumFilterSelect.addEventListener('change', (e) => {
        const albumSlug = e.target.value || 'all';
        if (state.selectedAlbum === albumSlug) return;

        state.selectedAlbum = albumSlug;
        if (
          state.alignedOnly &&
          albumSlug !== 'all' &&
          !alignedPhotos.some((p) => p.album === albumSlug)
        ) {
          state.alignedOnly = false;
          if (dom.alignedFilterBtn) {
            dom.alignedFilterBtn.classList.remove('active');
            dom.alignedFilterBtn.setAttribute('aria-pressed', 'false');
          }
        }

        applyFilters();
        if (dom.photoFeed) dom.photoFeed.scrollTop = 0;
        flyToArchive(albumSlug, 0.85);
        ensureArchivesForCurrentView();
      });
    }

    // Pin Mode Switcher
    dom.modeAllPinsBtn.addEventListener('click', () => {
      if (state.pinMode === 'all') return;
      state.pinMode = 'all';
      dom.modeAllPinsBtn.classList.add('active');
      dom.modeClusteredBtn.classList.remove('active');
      renderMapPins();
    });

    dom.modeClusteredBtn.addEventListener('click', () => {
      if (state.pinMode === 'landmark') return;
      state.pinMode = 'landmark';
      dom.modeClusteredBtn.classList.add('active');
      dom.modeAllPinsBtn.classList.remove('active');
      renderMapPins();
    });

    // Then & Now Aligned Landmarks Filter Toggle
    if (dom.alignedFilterBtn) {
      dom.alignedFilterBtn.addEventListener('click', () => {
        state.alignedOnly = !state.alignedOnly;
        dom.alignedFilterBtn.classList.toggle('active', state.alignedOnly);
        dom.alignedFilterBtn.setAttribute('aria-pressed', state.alignedOnly ? 'true' : 'false');

        // If enabling Then & Now with active sub-filters that yield 0 matches, clear those sub-filters so aligned landmarks always appear
        if (state.alignedOnly) {
          const wouldMatch = alignedPhotos.some((p) => {
            if (state.selectedAlbum !== 'all' && p.album !== state.selectedAlbum) return false;
            if (state.selectedEra !== 'all' && getEraKey(p.year) !== state.selectedEra) return false;
            const q = state.searchQuery.trim().toLowerCase();
            if (q && !getSearchText(p).includes(q)) return false;
            return true;
          });
          if (!wouldMatch) {
            state.selectedEra = 'all';
            if (dom.eraPills) {
              dom.eraPills.querySelectorAll('.era-pill').forEach((pill) => {
                pill.classList.toggle('active', pill.dataset.era === 'all');
              });
            }
            if (state.searchQuery) {
              state.searchQuery = '';
              if (dom.searchInput) dom.searchInput.value = '';
              if (dom.clearSearchBtn) dom.clearSearchBtn.classList.remove('visible');
            }
            const albumStillMatches = alignedPhotos.some(
              (p) => state.selectedAlbum === 'all' || p.album === state.selectedAlbum
            );
            if (!albumStillMatches) {
              state.selectedAlbum = 'all';
              if (dom.albumFilterSelect) dom.albumFilterSelect.value = 'all';
            }
          }
        }

        applyFilters();
        if (dom.photoFeed) {
          dom.photoFeed.scrollTop = 0;
        }
        if (state.alignedOnly && !isMobileViewport() && state.sidebarCollapsed) {
          setSidebarCollapsed(false);
        }

        if (state.alignedOnly && state.filteredPhotos.length > 0) {
          const latlngs = state.filteredPhotos.map((p) => [
            state.pinMode === 'all' ? p.displayLat || p.lat : p.lat,
            state.pinMode === 'all' ? p.displayLng || p.lng : p.lng,
          ]);
          map.flyToBounds(L.latLngBounds(latlngs), {
            padding: [56, 56],
            maxZoom: 16,
            duration: 0.75,
          });
        } else if (!state.alignedOnly) {
          flyToArchive(state.selectedAlbum, 0.75);
        }
      });
    }

    // Launch Interactive Past-in-Present Street View Comparison Modal (Compare Street View CTA)
    if (dom.compareStreetviewBtn) {
      dom.compareStreetviewBtn.addEventListener('click', () => {
        if (alignedPhotos.length === 0) return;
        const filteredAligned = state.filteredPhotos.filter((p) => Boolean(p._alignment));
        const selectedAligned = alignedPhotos.find((p) => p.id === state.selectedPhotoId);
        const startPhoto =
          selectedAligned ||
          (filteredAligned.length > 0 ? filteredAligned[0] : alignedPhotos[0]);

        if (isMobileViewport() && !state.sidebarCollapsed) {
          setSidebarCollapsed(true);
        }

        const targetLat =
          state.pinMode === 'all' ? startPhoto.displayLat || startPhoto.lat : startPhoto.lat;
        const targetLng =
          state.pinMode === 'all' ? startPhoto.displayLng || startPhoto.lng : startPhoto.lng;
        map.flyTo([targetLat, targetLng], Math.max(map.getZoom(), 15), { duration: 0.65 });

        openPhotoModal(startPhoto, alignedPhotos, 'pip');
      });
    }

    // Past-in-Present Mode Switcher & Opacity / Split Wipe Controls
    if (dom.stageModeSwitcher) {
      dom.stageModeSwitcher.addEventListener('click', (e) => {
        const btn = e.target.closest('.stage-mode-btn');
        if (!btn || !btn.dataset.mode) return;
        state.pipMode = btn.dataset.mode;
        syncPipVisuals();
        if (state.selectedPhoto) {
          syncUrlForPhoto(state.selectedPhoto, state.pipMode);
        }
      });
    }

    if (dom.pipSlider) {
      dom.pipSlider.addEventListener('input', (e) => {
        const val = Number(e.target.value);
        if (state.pipMode === 'wipe') {
          state.pipWipe = val;
        } else {
          state.pipOpacity = val;
        }
        syncPipVisuals();
      });
    }

    if (dom.pipPresetNowBtn) {
      dom.pipPresetNowBtn.addEventListener('click', () => {
        if (state.pipMode === 'wipe') state.pipWipe = 0;
        else state.pipOpacity = 0;
        syncPipVisuals();
      });
    }

    if (dom.pipPresetGhostBtn) {
      dom.pipPresetGhostBtn.addEventListener('click', () => {
        if (state.pipMode === 'wipe') state.pipWipe = 50;
        else state.pipOpacity = 55;
        syncPipVisuals();
      });
    }

    if (dom.pipPresetThenBtn) {
      dom.pipPresetThenBtn.addEventListener('click', () => {
        if (state.pipMode === 'wipe') state.pipWipe = 100;
        else state.pipOpacity = 100;
        syncPipVisuals();
      });
    }

    if (dom.pipFrameToggleBtn) {
      dom.pipFrameToggleBtn.addEventListener('click', () => {
        state.pipFramed = !state.pipFramed;
        syncPipVisuals();
      });
    }

    // Pointer Drag on Split-Wipe Curtain inside Past-in-Present Canvas
    if (dom.pipCanvas) {
      let draggingWipe = false;
      const updateWipeFromPointer = (clientX) => {
        if (!dom.pipInsetFrame) return;
        const rect = dom.pipInsetFrame.getBoundingClientRect();
        if (rect.width <= 0) return;
        const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
        state.pipWipe = pct;
        syncPipVisuals();
      };

      dom.pipCanvas.addEventListener('pointerdown', (e) => {
        if (state.pipMode !== 'wipe') return;
        draggingWipe = true;
        if (dom.pipCanvas.setPointerCapture) {
          try {
            dom.pipCanvas.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
        updateWipeFromPointer(e.clientX);
      });

      dom.pipCanvas.addEventListener('pointermove', (e) => {
        if (!draggingWipe || state.pipMode !== 'wipe') return;
        updateWipeFromPointer(e.clientX);
      });

      const stopWipeDrag = () => {
        draggingWipe = false;
      };
      dom.pipCanvas.addEventListener('pointerup', stopWipeDrag);
      dom.pipCanvas.addEventListener('pointercancel', stopWipeDrag);
    }

    // Random Photo Button
    dom.randomPhotoBtn.addEventListener('click', () => {
      const pool = state.filteredPhotos.length > 0 ? state.filteredPhotos : basePhotos;
      if (pool.length === 0) return;
      const randomPhoto = pool[Math.floor(Math.random() * pool.length)];
      focusPhotoOnMapAndOpen(randomPhoto);
    });

    // Sidebar Toggle & Mobile Drawer Controls
    dom.sidebarToggleBtn.addEventListener('click', () => {
      setSidebarCollapsed(!state.sidebarCollapsed);
    });

    if (dom.sidebarMobileCloseBtn) {
      dom.sidebarMobileCloseBtn.addEventListener('click', () => {
        setSidebarCollapsed(true);
      });
    }

    if (dom.sidebarBackdrop) {
      dom.sidebarBackdrop.addEventListener('click', () => {
        setSidebarCollapsed(true);
      });
    }

    window.addEventListener('resize', () => {
      if (dom.sidebarBackdrop) {
        dom.sidebarBackdrop.classList.toggle(
          'visible',
          !state.sidebarCollapsed && isMobileViewport()
        );
      }
    });

    // Search Input (debounced; also auto-loads matching unloaded archives on demand)
    dom.searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      dom.clearSearchBtn.classList.toggle('visible', state.searchQuery.length > 0);
      if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        searchDebounceTimer = null;
        applyFilters();
        ensureArchivesForCurrentView();
      }, 140);
    });

    dom.clearSearchBtn.addEventListener('click', () => {
      if (searchDebounceTimer) {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = null;
      }
      state.searchQuery = '';
      dom.searchInput.value = '';
      dom.clearSearchBtn.classList.remove('visible');
      applyFilters();
      scheduleLazyLoadForView(100);
    });

    // Era Filter Pills
    dom.eraPills.addEventListener('click', (e) => {
      const pill = e.target.closest('.era-pill');
      if (!pill) return;
      state.selectedEra = pill.dataset.era;
      dom.eraPills.querySelectorAll('.era-pill').forEach((p) => {
        p.classList.toggle('active', p === pill);
      });
      applyFilters();
      scheduleLazyLoadForView(100);
    });

    // Region Quick Jumps (auto-close sidebar drawer on mobile so map flyTo is visible)
    function jumpToRegion(lat, lng, zoom, duration) {
      if (isMobileViewport() && !state.sidebarCollapsed) {
        setSidebarCollapsed(true);
      }
      map.flyTo([lat, lng], zoom, { duration });
    }

    if (dom.regionJumpGroup) {
      dom.regionJumpGroup.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-jump]');
        if (!btn) return;
        const parts = btn.dataset.jump.split(',').map(Number);
        if (parts.length >= 3 && parts.every((n) => Number.isFinite(n))) {
          jumpToRegion(parts[0], parts[1], parts[2], 0.85);
        }
      });
    }

    // Google Maps Layer Switcher
    dom.layerBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        setGoogleTileLayer(btn.dataset.layer);
      });
    });

    // Modal Controls
    dom.modalCloseBtn.addEventListener('click', closePhotoModal);
    if (dom.modalFloatingCloseBtn) {
      dom.modalFloatingCloseBtn.addEventListener('click', closePhotoModal);
    }
    dom.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === dom.modalBackdrop) {
        closePhotoModal();
      }
    });

    dom.modalPrevBtn.addEventListener('click', () => stepModalPhoto(-1));
    dom.modalNextBtn.addEventListener('click', () => stepModalPhoto(1));

    dom.inspectorImg.addEventListener('click', () => {
      dom.inspectorImg.classList.toggle('zoomed');
    });

    // Touch swipe left / right on the photo stage for mobile navigation
    if (dom.inspectorStage) {
      let touchStartX = 0;
      let touchStartY = 0;
      let ignoreStageSwipe = false;
      dom.inspectorStage.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length !== 1) return;
          ignoreStageSwipe =
            state.pipMode === 'wipe' ||
            Boolean(e.target.closest('.pip-controls-dock, .stage-mode-switcher'));
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        },
        { passive: true }
      );
      dom.inspectorStage.addEventListener(
        'touchend',
        (e) => {
          if (ignoreStageSwipe || dom.inspectorImg.classList.contains('zoomed')) return;
          if (!e.changedTouches || e.changedTouches.length !== 1) return;
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            stepModalPhoto(dx < 0 ? 1 : -1);
          }
        },
        { passive: true }
      );
    }

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (!dom.modalBackdrop.classList.contains('open')) return;
      if (e.target && e.target.matches('input, textarea, select')) return;
      if (e.key === 'Escape') {
        closePhotoModal();
      } else if (e.key === 'ArrowLeft') {
        stepModalPhoto(-1);
      } else if (e.key === 'ArrowRight') {
        stepModalPhoto(1);
      }
    });
  }

  function scheduleLazyRefresh() {
    if (lazyRefreshTimer !== null) return;
    lazyRefreshTimer = setTimeout(() => {
      lazyRefreshTimer = null;
      applyFilters();
    }, 120);
  }

  function scheduleLazyLoadForView(delayMs = 130) {
    if (lazyLoadTimer !== null) clearTimeout(lazyLoadTimer);
    lazyLoadTimer = setTimeout(() => {
      lazyLoadTimer = null;
      ensureArchivesForCurrentView();
    }, delayMs);
  }

  function enqueueUnits(unitIds, prioritize = false) {
    let addedAny = false;
    for (let i = 0; i < unitIds.length; i++) {
      const uid = unitIds[i];
      if (!unitMetaById.has(uid)) continue;
      if (loadedUnits.has(uid)) {
        loadedUnits.get(uid).lastUsedAt = Date.now();
        continue;
      }
      if (loadingUnits.has(uid) || failedUnits.has(uid)) continue;
      if (pendingUnitSet.has(uid)) {
        if (prioritize) {
          const idx = pendingUnitQueue.indexOf(uid);
          if (idx > 0) {
            pendingUnitQueue.splice(idx, 1);
            pendingUnitQueue.unshift(uid);
          }
        }
        continue;
      }
      pendingUnitSet.add(uid);
      if (prioritize) {
        pendingUnitQueue.unshift(uid);
      } else {
        pendingUnitQueue.push(uid);
      }
      addedAny = true;
    }
    if (addedAny) {
      drainUnitQueue();
    }
  }

  function drainUnitQueue() {
    const MAX_CONCURRENCY = 4;
    while (activeFetchWorkers < MAX_CONCURRENCY && pendingUnitQueue.length > 0) {
      const uid = pendingUnitQueue.shift();
      pendingUnitSet.delete(uid);
      if (loadedUnits.has(uid) || loadingUnits.has(uid) || failedUnits.has(uid)) continue;
      const meta = unitMetaById.get(uid);
      if (!meta || !meta.file) continue;

      activeFetchWorkers++;
      loadingUnits.add(uid);
      updateHeaderSummary();

      fetch(`${dataUrl(meta.file)}?v=${encodeURIComponent(archiveCacheVersion)}`)
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .then((arc) => {
          hydrateArchiveUnit(uid, arc);
          scheduleLazyRefresh();
          tryResolvePendingDeepLink();
        })
        .catch((err) => {
          failedUnits.add(uid);
          console.warn(`Archive unit ${uid} failed to load:`, err);
        })
        .finally(() => {
          loadingUnits.delete(uid);
          activeFetchWorkers--;
          updateHeaderSummary();
          if (pendingUnitQueue.length > 0) {
            drainUnitQueue();
          } else if (loadingUnits.size === 0) {
            scheduleLazyRefresh();
          }
        });
    }
  }

  function ensureArchivesForCurrentView() {
    if (!manifestLoaded) return;
    const now = Date.now();
    const vb = getCurrentPaddedBounds(0.18);
    const zoom = map ? map.getZoom() : 2;
    const q = state.searchQuery.trim().toLowerCase();
    const album = state.selectedAlbum;

    // Touch LRU timestamp for already-loaded units visible in the current viewport or selected archive
    loadedUnits.forEach((u) => {
      if (album !== 'all' && u.slug === album) {
        u.lastUsedAt = now;
        return;
      }
      const meta = unitMetaById.get(u.id);
      if (vb && meta && meta.bbox && bboxIntersects(meta.bbox, vb.south, vb.west, vb.north, vb.east, vb.spansWorld)) {
        u.lastUsedAt = now;
      }
    });

    if (state.alignedOnly) return;

    // 1. Explicitly selected external archive
    if (album !== 'all' && unitsBySlug.has(album)) {
      const slugUnits = unitsBySlug.get(album);
      if (slugUnits.length === 1) {
        enqueueUnits([slugUnits[0].id], true);
        return;
      }
      // Sharded archive: if searching, load all shards so search covers 100% of the archive
      if (q.length >= 2) {
        enqueueUnits(
          slugUnits.map((u) => u.id),
          true
        );
        return;
      }
      // Otherwise load shards intersecting the viewport (or lead shard if zoomed out)
      const inViewIds = [];
      for (let i = 0; i < slugUnits.length; i++) {
        const u = slugUnits[i];
        if (!vb || bboxIntersects(u.bbox, vb.south, vb.west, vb.north, vb.east, vb.spansWorld)) {
          inViewIds.push(u.id);
        }
      }
      if (inViewIds.length > 0 && inViewIds.length <= 8) {
        enqueueUnits(inViewIds, true);
      } else if (inViewIds.length > 8) {
        // Zoomed out on a global/continental sharded archive (e.g. PastVu): load top 2 densest shards for sidebar feed while overview clusters render the globe
        const hasAnyLoaded = slugUnits.some((u) => loadedUnits.has(u.id));
        if (!hasAnyLoaded) {
          const sorted = slugUnits.slice().sort((a, b) => (b.count || 0) - (a.count || 0));
          enqueueUnits(
            sorted.slice(0, 2).map((u) => u.id),
            true
          );
        }
      } else {
        // Still flying to archive region: load closest shard to archive center immediately
        const hasAnyLoaded = slugUnits.some((u) => loadedUnits.has(u.id));
        if (!hasAnyLoaded) {
          const mEntry = manifestBySlug.get(album);
          const cLat = mEntry && mEntry.center ? mEntry.center[0] : 0;
          const cLng = mEntry && mEntry.center ? mEntry.center[1] : 0;
          const sorted = slugUnits.slice().sort((a, b) => {
            const da = Math.hypot(((a.bbox[0] + a.bbox[2]) / 2) - cLat, ((a.bbox[1] + a.bbox[3]) / 2) - cLng);
            const db = Math.hypot(((b.bbox[0] + b.bbox[2]) / 2) - cLat, ((b.bbox[1] + b.bbox[3]) / 2) - cLng);
            return da - db;
          });
          enqueueUnits(
            sorted.slice(0, 2).map((u) => u.id),
            true
          );
        }
      }
      return;
    }

    // 2. Global search across unloaded archives whose title/city/slug/badge matches query
    if (album === 'all' && q.length >= 2) {
      const matchedUnits = [];
      let matchedArchives = 0;
      manifestBySlug.forEach((entry, slug) => {
        if (matchedArchives >= 4 || matchedUnits.length >= 12) return;
        const hay = `${slug} ${entry.title || ''} ${entry.shortTitle || ''} ${entry.city || ''} ${entry.badge || ''}`.toLowerCase();
        if (hay.includes(q)) {
          const su = unitsBySlug.get(slug) || [];
          const unloaded = su.filter((u) => !loadedUnits.has(u.id));
          if (unloaded.length > 0 && unloaded.length <= 8) {
            matchedArchives++;
            for (let i = 0; i < unloaded.length && matchedUnits.length < 12; i++) {
              matchedUnits.push(unloaded[i].id);
            }
          }
        }
      });
      if (matchedUnits.length > 0) {
        enqueueUnits(matchedUnits, true);
      }
    }

    // 3. Viewport-driven lazy loading in "All Archives" mode when zoomed in to regional/city level
    if (album === 'all' && vb && zoom >= LAZY_LOAD_MIN_ZOOM && overviewCells.length > 0) {
      const eraIdx = state.selectedEra !== 'all' ? ERA_INDEX_MAP[state.selectedEra] : -1;
      const candidateCounts = new Map();

      for (let i = 0; i < overviewCells.length; i++) {
        const oc = overviewCells[i];
        if (loadedUnits.has(oc.unitId) || loadingUnits.has(oc.unitId) || failedUnits.has(oc.unitId)) {
          continue;
        }
        if (oc.maxLat < vb.south || oc.minLat > vb.north) continue;
        if (!vb.spansWorld && (oc.maxLng < vb.west || oc.minLng > vb.east)) continue;
        const cnt = eraIdx >= 0 ? oc.eraCounts[eraIdx] : oc.count;
        if (cnt <= 0) continue;
        candidateCounts.set(oc.unitId, (candidateCounts.get(oc.unitId) || 0) + cnt);
      }

      if (candidateCounts.size > 0) {
        const ranked = Array.from(candidateCounts.entries()).sort((a, b) => b[1] - a[1]);
        const minCount = zoom >= 12 ? 1 : zoom >= 10 ? 5 : 20;
        const maxBurst = zoom >= 12 ? 18 : zoom >= 10 ? 10 : 6;
        const toLoad = [];
        for (let i = 0; i < ranked.length && toLoad.length < maxBurst; i++) {
          const [uid, visCnt] = ranked[i];
          const meta = unitMetaById.get(uid);
          if (visCnt >= minCount || (zoom >= 10 && meta && meta.sizeBytes <= 1500000)) {
            toLoad.push(uid);
          }
        }
        if (toLoad.length > 0) {
          enqueueUnits(toLoad, false);
        }
      }
    }
  }

  // Load lightweight spatial manifest + overview cluster index (< 1.2 MB raw, ~320 KB gzipped)
  // Full archive/shard JSONs load lazily on demand as the user zooms into regions or selects archives.
  async function loadExternalArchives() {
    archivesStillLoading = 1;
    updateHeaderSummary();
    updateAlbumCountBadges();

    try {
      const [mResp, ovResp] = await Promise.all([
        fetch(dataUrl('data/archives/manifest.json')),
        fetch(dataUrl('data/archives/overview.json')).catch(() => null),
      ]);
      if (!mResp.ok) {
        archivesStillLoading = 0;
        updateHeaderSummary();
        return;
      }
      const manifest = await mResp.json();
      if (manifest && manifest.generatedAt) {
        archiveCacheVersion = manifest.generatedAt;
      }
      const entries = Array.isArray(manifest && manifest.archives) ? manifest.archives : [];

      manifestTotalPhotos = 0;
      manifestTotalLocations = 0;
      manifestEraCounts = [0, 0, 0, 0, 0, 0, 0];

      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const slug = entry.slug;
        if (!slug) continue;
        manifestBySlug.set(slug, entry);
        manifestTotalPhotos += entry.geolocatedCount || 0;
        manifestTotalLocations += entry.uniqueLocationCount || 0;
        if (Array.isArray(entry.eraCounts)) {
          for (let ei = 0; ei < 7; ei++) {
            manifestEraCounts[ei] += entry.eraCounts[ei] || 0;
          }
        }

        albumPhotoCounts.set(slug, entry.geolocatedCount || 0);
        albumBySlug.set(slug, {
          slug,
          title: entry.title || slug,
          shortTitle: entry.shortTitle || slug,
          shortUrl: entry.sourceUrl || '',
          center: entry.center || [22.0, 5.0],
          zoom: entry.zoom || 12,
          geolocatedCount: entry.geolocatedCount || 0,
        });
        if (!ARCHIVE_OPTIONS_META[slug]) {
          ARCHIVE_OPTIONS_META[slug] = {
            label: entry.title || entry.shortTitle || slug,
            badge: entry.badge || slug.toUpperCase(),
            view: entry.center ? [entry.center[0], entry.center[1], entry.zoom || 12] : [22.0, 5.0, 2],
          };
        }

        const slugUnits = [];
        if (entry.sharded && Array.isArray(entry.shards) && entry.shards.length > 0) {
          for (let si = 0; si < entry.shards.length; si++) {
            const s = entry.shards[si];
            const uMeta = {
              id: s.id,
              slug,
              file: s.file,
              bbox: s.bbox || entry.bbox,
              count: s.count || 0,
              locs: s.locs || 0,
              sizeBytes: s.sizeBytes || 0,
              minYear: s.minYear != null ? s.minYear : null,
              maxYear: s.maxYear != null ? s.maxYear : null,
              eraCounts: s.eraCounts || [0, 0, 0, 0, 0, 0, 0],
            };
            slugUnits.push(uMeta);
            unitMetaById.set(uMeta.id, uMeta);
          }
        } else if (entry.file) {
          const uMeta = {
            id: slug,
            slug,
            file: entry.file,
            bbox: entry.bbox,
            count: entry.geolocatedCount || 0,
            locs: entry.uniqueLocationCount || 0,
            sizeBytes: entry.sizeBytes || 0,
            minYear: entry.minYear != null ? entry.minYear : null,
            maxYear: entry.maxYear != null ? entry.maxYear : null,
            eraCounts: entry.eraCounts || [0, 0, 0, 0, 0, 0, 0],
          };
          slugUnits.push(uMeta);
          unitMetaById.set(uMeta.id, uMeta);
        }
        unitsBySlug.set(slug, slugUnits);
      }

      if (ovResp && ovResp.ok) {
        const ov = await ovResp.json();
        const ovUnits = Array.isArray(ov.units) ? ov.units : [];
        const ovSlugs = Array.isArray(ov.unitSlug) ? ov.unitSlug : [];
        const rawCells = Array.isArray(ov.cells) ? ov.cells : [];
        const parsed = new Array(rawCells.length);
        for (let i = 0; i < rawCells.length; i++) {
          const c = rawCells[i];
          const lat = c[1];
          const lng = c[2];
          const sinLat = Math.sin(lat * DEG_TO_RAD);
          const wy = 256 * (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI));
          const wx = 256 * ((lng + 180) / 360);
          parsed[i] = {
            unitId: ovUnits[c[0]],
            slug: ovSlugs[c[0]],
            lat,
            lng,
            wx,
            wy,
            count: c[3],
            locs: c[4],
            minLat: c[5],
            minLng: c[6],
            maxLat: c[7],
            maxLng: c[8],
            minYear: c[9],
            maxYear: c[10],
            eraCounts: [c[11], c[12], c[13], c[14], c[15], c[16], c[17]],
          };
        }
        overviewCells = parsed;
      }

      manifestLoaded = true;
      archivesStillLoading = 0;
      applyFilters();
      enqueueDeepLinkUnitsIfNeeded();
      ensureArchivesForCurrentView();
      tryResolvePendingDeepLink();
    } catch (err) {
      archivesStillLoading = 0;
      updateHeaderSummary();
      console.warn('External archives manifest unavailable:', err);
    }
  }

  // =========================================================================
  // Deep-Link URL Syncing & Native Share (Exact Photo & Location Links)
  // =========================================================================
  let hasUserInteractedWithMap = false;

  function parseInitialDeepLink() {
    try {
      const searchStr =
        window.location.search && window.location.search.length > 1
          ? window.location.search
          : window.location.hash && window.location.hash.includes('=')
            ? `?${window.location.hash.replace(/^#/, '')}`
            : '';
      if (!searchStr) return null;
      const params = new URLSearchParams(searchStr);
      const photoId = (params.get('photo') || params.get('p') || '').trim() || null;
      const rawLat = params.get('lat');
      const rawLng = params.get('lng');
      const rawZ = params.get('z') || params.get('zoom');
      const lat = rawLat != null && rawLat !== '' ? Number(rawLat) : NaN;
      const lng = rawLng != null && rawLng !== '' ? Number(rawLng) : NaN;
      const zoom = rawZ != null && rawZ !== '' ? Number(rawZ) : NaN;
      const album = (params.get('album') || params.get('archive') || '').trim() || null;
      const mode = (params.get('mode') || '').trim() || null;
      if (!photoId && !Number.isFinite(lat) && !album) return null;
      return {
        photoId,
        lat: Number.isFinite(lat) ? lat : NaN,
        lng: Number.isFinite(lng) ? lng : NaN,
        zoom: Number.isFinite(zoom) ? Math.max(2, Math.min(20, zoom)) : NaN,
        album,
        mode: mode === 'pip' || mode === 'wipe' || mode === 'original' ? mode : null,
        resolved: !photoId,
      };
    } catch (_) {
      return null;
    }
  }

  const pendingDeepLink = parseInitialDeepLink();

  function buildShareUrlForPhoto(photo, pipModeOverride) {
    const url = new URL(window.location.href);
    const params = new URLSearchParams();
    if (photo && photo.id) {
      params.set('photo', photo.id);
      if (photo.album && !photo.id.startsWith(`${photo.album}:`)) {
        params.set('album', photo.album);
      }
      if (Number.isFinite(photo.lat) && Number.isFinite(photo.lng)) {
        params.set('lat', photo.lat.toFixed(5));
        params.set('lng', photo.lng.toFixed(5));
      }
      const z = map ? Math.max(15, Math.round(map.getZoom() * 4) / 4) : 16;
      params.set('z', String(z));
      if (photo._alignment && pipModeOverride && pipModeOverride !== 'original') {
        params.set('mode', pipModeOverride);
      }
    }
    url.search = params.toString();
    url.hash = '';
    return url.toString();
  }

  function syncUrlForPhoto(photo, pipModeOverride) {
    if (!photo || !window.history || !window.history.replaceState) return;
    if (pendingDeepLink && !pendingDeepLink.resolved) return;
    try {
      const nextUrl = buildShareUrlForPhoto(photo, pipModeOverride);
      window.history.replaceState(null, '', nextUrl);
    } catch (_) {}
  }

  function syncUrlWithCurrentView(forceClearPhoto = false) {
    if (!map || !window.history || !window.history.replaceState) return;
    if (pendingDeepLink && !pendingDeepLink.resolved) return;
    const modalOpen = dom.modalBackdrop && dom.modalBackdrop.classList.contains('open');
    if (!forceClearPhoto && (modalOpen || mobilePeekPhoto)) {
      const active = modalOpen ? state.selectedPhoto : mobilePeekPhoto;
      if (active) {
        syncUrlForPhoto(active, modalOpen && active._alignment ? state.pipMode : null);
        return;
      }
    }
    try {
      const c = map.getCenter();
      const z = Math.round(map.getZoom() * 4) / 4;
      const url = new URL(window.location.href);
      const params = new URLSearchParams();
      params.set('lat', c.lat.toFixed(5));
      params.set('lng', c.lng.toFixed(5));
      params.set('z', String(z));
      if (state.selectedAlbum && state.selectedAlbum !== 'all') {
        params.set('archive', state.selectedAlbum);
      }
      url.search = params.toString();
      url.hash = '';
      window.history.replaceState(null, '', url.toString());
    } catch (_) {}
  }

  function findPhotoByIdInMemory(photoId) {
    if (!photoId) return null;
    for (let i = 0; i < basePhotos.length; i++) {
      if (basePhotos[i].id === photoId) return basePhotos[i];
    }
    let found = null;
    loadedUnits.forEach((u) => {
      if (found || !u || !u.photos) return;
      for (let i = 0; i < u.photos.length; i++) {
        if (u.photos[i].id === photoId) {
          found = u.photos[i];
          return;
        }
      }
    });
    return found;
  }

  function enqueueDeepLinkUnitsIfNeeded() {
    if (!pendingDeepLink || pendingDeepLink.resolved || !pendingDeepLink.photoId) return;
    if (!manifestLoaded) return;

    const pid = pendingDeepLink.photoId;
    const colonIdx = pid.indexOf(':');
    const inferredSlug =
      pendingDeepLink.album || (colonIdx > 0 ? pid.slice(0, colonIdx) : null);

    if (inferredSlug && unitsBySlug.has(inferredSlug)) {
      const slugUnits = unitsBySlug.get(inferredSlug) || [];
      if (slugUnits.length === 1) {
        enqueueUnits([slugUnits[0].id], true);
        return;
      }
      if (Number.isFinite(pendingDeepLink.lat) && Number.isFinite(pendingDeepLink.lng)) {
        const pad = 0.04;
        const lat = pendingDeepLink.lat;
        const lng = pendingDeepLink.lng;
        const matching = slugUnits.filter(
          (u) =>
            !u.bbox ||
            (lat >= u.bbox[0] - pad &&
              lat <= u.bbox[2] + pad &&
              lng >= u.bbox[1] - pad &&
              lng <= u.bbox[3] + pad)
        );
        if (matching.length > 0) {
          enqueueUnits(
            matching.map((u) => u.id),
            true
          );
          return;
        }
        const byDist = slugUnits.slice().sort((a, b) => {
          const da = a.bbox
            ? Math.hypot((a.bbox[0] + a.bbox[2]) / 2 - lat, (a.bbox[1] + a.bbox[3]) / 2 - lng)
            : 9999;
          const db = b.bbox
            ? Math.hypot((b.bbox[0] + b.bbox[2]) / 2 - lat, (b.bbox[1] + b.bbox[3]) / 2 - lng)
            : 9999;
          return da - db;
        });
        enqueueUnits(
          byDist.slice(0, 3).map((u) => u.id),
          true
        );
        return;
      }
      // No coordinates in URL: load archive shards (up to 8) to locate photo
      enqueueUnits(
        slugUnits.slice(0, 8).map((u) => u.id),
        true
      );
    }
  }

  function tryResolvePendingDeepLink() {
    if (!pendingDeepLink || pendingDeepLink.resolved || !pendingDeepLink.photoId) return false;
    const match = findPhotoByIdInMemory(pendingDeepLink.photoId);
    if (!match) return false;

    pendingDeepLink.resolved = true;
    applyFilters();

    const targetLat = state.pinMode === 'all' ? match.displayLat || match.lat : match.lat;
    const targetLng = state.pinMode === 'all' ? match.displayLng || match.lng : match.lng;
    const targetZoom = Number.isFinite(pendingDeepLink.zoom)
      ? Math.max(pendingDeepLink.zoom, 15)
      : 16;

    if (map) {
      map.setView([targetLat, targetLng], targetZoom, { animate: false });
    }

    const colocated = getColocatedPhotos(match);
    const context = colocated.length > 1 ? colocated : state.filteredPhotos;
    openPhotoModal(match, context, pendingDeepLink.mode || undefined);
    return true;
  }

  async function sharePhotoLink(photo, triggerBtn, labelEl) {
    if (!photo) return;
    const shareUrl = buildShareUrlForPhoto(
      photo,
      photo._alignment && dom.modalBackdrop && dom.modalBackdrop.classList.contains('open')
        ? state.pipMode
        : null
    );
    const title = `${photo.title || 'Historical Photograph'} (${photo.yearLabel || 'Archival'})`;
    const text = `${title} — ${photo.albumShortTitle || 'Historical Photo Time Machine'}`;

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      }
    } catch (_) {}

    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = shareUrl;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        ta.remove();
      } catch (_) {}
    }

    if (copied && triggerBtn) {
      const target = labelEl || triggerBtn.querySelector('span');
      const prevText = target ? target.textContent : '';
      triggerBtn.classList.add('copied');
      if (target) target.textContent = 'Link Copied ✓';
      setTimeout(() => {
        triggerBtn.classList.remove('copied');
        if (target && prevText) target.textContent = prevText;
      }, 2000);
    }
  }

  // =========================================================================
  // Mobile-First Google Maps-Style PWA Experience (GPS, Sheet, Peek, Swipe)
  // =========================================================================
  let userLocation = null; // { lat, lng, accuracy }
  let userLocationMarker = null;
  let userAccuracyCircle = null;
  let geoWatchId = null;
  let mobileNearbyTimer = null;
  let mobilePeekPhoto = null;
  let mobilePeekList = [];
  let mobileSheetState = 'peek'; // 'peek' | 'half' | 'full'
  let deferredInstallPrompt = null;

  const mobileDom = {
    searchInput: document.getElementById('mobile-search-input'),
    searchClear: document.getElementById('mobile-search-clear'),
    archiveBtn: document.getElementById('mobile-archive-btn'),
    archiveBtnLabel: document.getElementById('mobile-archive-btn-label'),
    filterChips: document.getElementById('mobile-filter-chips'),
    nearMeChip: document.getElementById('mobile-near-me-chip'),
    alignedChip: document.getElementById('mobile-aligned-chip'),
    fabs: document.getElementById('mobile-map-fabs'),
    layersFab: document.getElementById('mobile-layers-fab'),
    locateFab: document.getElementById('mobile-locate-fab'),
    pinPeek: document.getElementById('mobile-pin-peek'),
    peekMain: document.getElementById('mobile-peek-main'),
    peekThumb: document.getElementById('mobile-peek-thumb'),
    peekYear: document.getElementById('mobile-peek-year'),
    peekCount: document.getElementById('mobile-peek-count'),
    peekDist: document.getElementById('mobile-peek-dist'),
    peekTitle: document.getElementById('mobile-peek-title'),
    peekSub: document.getElementById('mobile-peek-sub'),
    peekClose: document.getElementById('mobile-peek-close'),
    peekStrip: document.getElementById('mobile-peek-strip'),
    peekOpenBtn: document.getElementById('mobile-peek-open-btn'),
    peekShareBtn: document.getElementById('mobile-peek-share-btn'),
    inspectorShareBtn: document.getElementById('inspector-share-btn'),
    inspectorShareLabel: document.getElementById('inspector-share-label'),
    sheet: document.getElementById('mobile-nearby-sheet'),
    sheetDragZone: document.getElementById('mobile-sheet-drag-zone'),
    sheetTitle: document.getElementById('mobile-sheet-title'),
    sheetSubtitle: document.getElementById('mobile-sheet-subtitle'),
    installBtn: document.getElementById('mobile-install-btn'),
    gpsCtaBtn: document.getElementById('mobile-gps-cta-btn'),
    cityChips: document.getElementById('mobile-city-chips'),
    nearbyList: document.getElementById('mobile-nearby-list'),
    layersBackdrop: document.getElementById('mobile-layers-backdrop'),
    layersSheet: document.getElementById('mobile-layers-sheet'),
    layersClose: document.getElementById('mobile-layers-close'),
    pinModeAll: document.getElementById('mobile-pin-mode-all'),
    pinModeGrouped: document.getElementById('mobile-pin-mode-grouped'),
    archiveBackdrop: document.getElementById('mobile-archive-backdrop'),
    archiveSheet: document.getElementById('mobile-archive-sheet'),
    archiveClose: document.getElementById('mobile-archive-close'),
    archiveSearch: document.getElementById('mobile-archive-search'),
    archiveList: document.getElementById('mobile-archive-list'),
  };

  function haversineMeters(lat1, lng1, lat2, lng2) {
    const dLat = (lat2 - lat1) * DEG_TO_RAD;
    const dLng = (lng2 - lng1) * DEG_TO_RAD;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * DEG_TO_RAD) *
        Math.cos(lat2 * DEG_TO_RAD) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function formatDistanceShort(meters) {
    if (meters == null || !Number.isFinite(meters)) return '';
    if (meters < 100) return `${Math.max(1, Math.round(meters))} m`;
    if (meters < 1000) return `${Math.round(meters / 10) * 10} m`;
    if (meters < 10000) return `${(meters / 1000).toFixed(1)} km`;
    return `${Math.round(meters / 1000)} km`;
  }

  function updateUserLocationOnMap(lat, lng, accuracy) {
    if (!map) return;
    userLocation = { lat, lng, accuracy: accuracy || 30 };

    if (!userAccuracyCircle) {
      userAccuracyCircle = L.circle([lat, lng], {
        radius: Math.min(Math.max(accuracy || 30, 15), 250),
        color: '#1a73e8',
        weight: 1,
        opacity: 0.35,
        fillColor: '#1a73e8',
        fillOpacity: 0.12,
        interactive: false,
      }).addTo(map);
    } else {
      userAccuracyCircle.setLatLng([lat, lng]);
      userAccuracyCircle.setRadius(Math.min(Math.max(accuracy || 30, 15), 250));
    }

    if (!userLocationMarker) {
      userLocationMarker = L.marker([lat, lng], {
        icon: L.divIcon({
          className: 'user-location-marker',
          html: '<div class="user-loc-dot-wrap"><span class="user-loc-pulse"></span><span class="user-loc-core"></span></div>',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        }),
        interactive: false,
        zIndexOffset: 2000,
      }).addTo(map);
    } else {
      userLocationMarker.setLatLng([lat, lng]);
    }

    if (mobileDom.locateFab) {
      mobileDom.locateFab.classList.remove('locating');
      mobileDom.locateFab.classList.add('tracking');
    }
    if (mobileDom.nearMeChip) {
      mobileDom.nearMeChip.classList.add('active');
    }
    if (mobileDom.gpsCtaBtn) {
      mobileDom.gpsCtaBtn.hidden = true;
    }
  }

  function requestUserLocation(flyToUser = true) {
    if (!navigator.geolocation) {
      if (mobileDom.sheetSubtitle) {
        mobileDom.sheetSubtitle.textContent = 'Geolocation is not supported in this browser.';
      }
      return;
    }

    if (userLocation && flyToUser && map) {
      map.flyTo([userLocation.lat, userLocation.lng], Math.max(map.getZoom(), 14), { duration: 0.65 });
      scheduleLazyLoadForView(180);
      return;
    }

    if (mobileDom.locateFab) {
      mobileDom.locateFab.classList.add('locating');
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        updateUserLocationOnMap(latitude, longitude, accuracy);
        if (flyToUser && map) {
          map.flyTo([latitude, longitude], 14, { duration: 0.75 });
        }
        scheduleLazyLoadForView(200);
        scheduleMobileNearbyRender(150);

        if (geoWatchId == null) {
          geoWatchId = navigator.geolocation.watchPosition(
            (watchPos) => {
              updateUserLocationOnMap(
                watchPos.coords.latitude,
                watchPos.coords.longitude,
                watchPos.coords.accuracy
              );
              scheduleMobileNearbyRender(600);
            },
            () => {},
            { enableHighAccuracy: false, maximumAge: 15000, timeout: 15000 }
          );
        }
      },
      (err) => {
        if (mobileDom.locateFab) {
          mobileDom.locateFab.classList.remove('locating');
        }
        if (mobileDom.sheetSubtitle && err && err.code === 1) {
          mobileDom.sheetSubtitle.textContent = 'Location permission denied · Pan map to explore';
        }
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 12000 }
    );
  }

  function setMobileSheetState(nextState) {
    if (!mobileDom.sheet) return;
    mobileSheetState = nextState;
    mobileDom.sheet.classList.remove('state-peek', 'state-half', 'state-full', 'dragging');
    mobileDom.sheet.style.transform = '';
    mobileDom.sheet.classList.add(`state-${nextState}`);
  }

  function openMobilePinPeek(photo, contextList) {
    if (!mobileDom.pinPeek || !photo) return;
    mobilePeekPhoto = photo;
    mobilePeekList = Array.isArray(contextList) && contextList.length > 0 ? contextList : [photo];
    state.selectedPhotoId = photo.id;
    renderMapPins();
    syncUrlForPhoto(photo, null);

    if (mobileDom.peekThumb) {
      mobileDom.peekThumb.src = photo.thumbUrl || photo.previewUrl || '';
      mobileDom.peekThumb.alt = photo.title || '';
    }
    if (mobileDom.peekYear) {
      mobileDom.peekYear.textContent = photo.yearLabel || 'Undated';
      mobileDom.peekYear.style.background = getEraColor(photo.year);
    }
    if (mobileDom.peekCount) {
      if (mobilePeekList.length > 1) {
        mobileDom.peekCount.textContent = `${mobilePeekList.length} photos here`;
        mobileDom.peekCount.hidden = false;
      } else {
        mobileDom.peekCount.hidden = true;
      }
    }
    if (mobileDom.peekDist) {
      if (userLocation) {
        const d = haversineMeters(userLocation.lat, userLocation.lng, photo.lat, photo.lng);
        mobileDom.peekDist.textContent = `${formatDistanceShort(d)} away`;
        mobileDom.peekDist.hidden = false;
      } else {
        mobileDom.peekDist.hidden = true;
      }
    }
    if (mobileDom.peekTitle) {
      mobileDom.peekTitle.textContent = photo.title || 'Historical Photograph';
    }
    if (mobileDom.peekSub) {
      mobileDom.peekSub.textContent = [photo.albumShortTitle, photo.locationName]
        .filter(Boolean)
        .join(' · ');
    }

    if (mobileDom.peekStrip) {
      if (mobilePeekList.length > 1) {
        mobileDom.peekStrip.innerHTML = '';
        mobilePeekList.slice(0, 20).forEach((p) => {
          const item = document.createElement('button');
          item.type = 'button';
          item.className = `mobile-peek-strip-item ${p.id === photo.id ? 'active' : ''}`;
          item.innerHTML = `<img src="${p.thumbUrl || p.previewUrl || ''}" alt="" loading="lazy" /><span>${escapeHtml(p.year ? String(p.year) : '?')}</span>`;
          item.addEventListener('click', (e) => {
            e.stopPropagation();
            openMobilePinPeek(p, mobilePeekList);
          });
          mobileDom.peekStrip.appendChild(item);
        });
        mobileDom.peekStrip.hidden = false;
      } else {
        mobileDom.peekStrip.hidden = true;
      }
    }

    mobileDom.pinPeek.hidden = false;
    if (mobileDom.sheet) mobileDom.sheet.classList.add('hidden-for-peek');
    if (mobileDom.fabs) mobileDom.fabs.classList.add('peek-open');
  }

  function closeMobilePinPeek() {
    if (!mobileDom.pinPeek || mobileDom.pinPeek.hidden) return;
    mobileDom.pinPeek.hidden = true;
    mobilePeekPhoto = null;
    mobilePeekList = [];
    if (mobileDom.sheet) mobileDom.sheet.classList.remove('hidden-for-peek');
    if (mobileDom.fabs) mobileDom.fabs.classList.remove('peek-open');
    if (state.selectedPhotoId) {
      state.selectedPhotoId = null;
      renderMapPins();
    }
    syncUrlWithCurrentView(true);
  }

  function scheduleMobileNearbyRender(delayMs = 100) {
    if (!isMobileViewport() || !mobileDom.nearbyList) return;
    if (mobileNearbyTimer) clearTimeout(mobileNearbyTimer);
    mobileNearbyTimer = setTimeout(() => {
      mobileNearbyTimer = null;
      renderMobileNearbySheet();
    }, delayMs);
  }

  function renderMobileNearbySheet() {
    if (!isMobileViewport() || !map || !mobileDom.nearbyList) return;

    const bounds = map.getBounds();
    const center = map.getCenter();
    const zoom = map.getZoom();
    const userInView =
      userLocation &&
      bounds.contains([userLocation.lat, userLocation.lng]);

    const refLat = userInView ? userLocation.lat : center.lat;
    const refLng = userInView ? userLocation.lng : center.lng;

    const locs = state.filteredLocations || [];
    const inViewItems = [];
    for (let i = 0; i < locs.length; i++) {
      const loc = locs[i];
      if (!bounds.contains([loc.lat, loc.lng])) continue;
      const lead = loc.alignedPhoto || loc.photos[0];
      if (!lead) continue;
      const sortDist = haversineMeters(refLat, refLng, loc.lat, loc.lng);
      const userDist = userLocation
        ? haversineMeters(userLocation.lat, userLocation.lng, loc.lat, loc.lng)
        : null;
      inViewItems.push({
        photo: lead,
        photos: loc.photos,
        sortDist,
        userDist,
        count: loc.photos.length,
      });
    }

    inViewItems.sort((a, b) => a.sortDist - b.sortDist);
    const shown = inViewItems.slice(0, 60);

    // Update mobile sheet header text
    if (mobileDom.sheetTitle) {
      if (shown.length > 0 && userInView) {
        mobileDom.sheetTitle.textContent = 'Photos Near You';
      } else if (shown.length > 0) {
        mobileDom.sheetTitle.textContent = 'Photos in This Area';
      } else if (zoom < LAZY_LOAD_MIN_ZOOM) {
        mobileDom.sheetTitle.textContent = 'Zoom In to Explore';
      } else if (loadingUnits.size > 0) {
        mobileDom.sheetTitle.textContent = 'Loading Nearby Archives…';
      } else {
        mobileDom.sheetTitle.textContent = 'Explore Historical Photos';
      }
    }

    if (mobileDom.sheetSubtitle) {
      const atlasTotal = formatClusterCount(getAtlasTotalPhotos());
      if (shown.length > 0) {
        const photoSum = inViewItems.reduce((acc, it) => acc + it.count, 0);
        mobileDom.sheetSubtitle.textContent = `${photoSum.toLocaleString()} photos across ${inViewItems.length.toLocaleString()} spots · ${atlasTotal} global`;
      } else if (loadingUnits.size > 0) {
        mobileDom.sheetSubtitle.textContent = `Fetching ${loadingUnits.size} regional archive shard${loadingUnits.size > 1 ? 's' : ''}…`;
      } else {
        mobileDom.sheetSubtitle.textContent = `${atlasTotal} photos across ${albumBySlug.size} open archives`;
      }
    }

    // Update archive pill badge
    if (mobileDom.archiveBtn && mobileDom.archiveBtnLabel) {
      if (state.selectedAlbum === 'all') {
        mobileDom.archiveBtn.classList.remove('active');
        mobileDom.archiveBtnLabel.textContent = 'Archives';
      } else {
        const meta = ARCHIVE_OPTIONS_META[state.selectedAlbum];
        mobileDom.archiveBtn.classList.add('active');
        mobileDom.archiveBtnLabel.textContent = (meta && meta.badge) || state.selectedAlbum.slice(0, 6).toUpperCase();
      }
    }

    if (shown.length === 0) {
      mobileDom.nearbyList.innerHTML = `
        <div class="mobile-nearby-empty">
          ${
            zoom < LAZY_LOAD_MIN_ZOOM
              ? 'Tap any amber cluster bubble on the map, tap <strong>Near Me</strong>, or pick a city above to load historical photo pins.'
              : loadingUnits.size > 0
                ? 'Loading historical photographs for this area…'
                : 'No loaded photos in this view yet. Pan to a city, zoom out, or tap <strong>Near Me</strong>.'
          }
        </div>
      `;
      return;
    }

    const frag = document.createDocumentFragment();
    for (let i = 0; i < shown.length; i++) {
      const entry = shown[i];
      const p = entry.photo;
      const card = document.createElement('article');
      card.className = 'mobile-nearby-card';
      card.setAttribute('role', 'listitem');
      const distStr = entry.userDist != null ? `${formatDistanceShort(entry.userDist)} away` : '';
      card.innerHTML = `
        <div class="mobile-nearby-thumb-wrap">
          <img class="mobile-nearby-thumb" src="${p.thumbUrl || p.previewUrl || ''}" alt="${escapeHtml(p.title)}" loading="lazy" />
          ${entry.count > 1 ? `<span class="mobile-nearby-count-badge">+${entry.count}</span>` : ''}
        </div>
        <div class="mobile-nearby-body">
          <div class="mobile-nearby-meta">
            <span class="mobile-nearby-year" style="background: ${getEraColor(p.year)}">${escapeHtml(p.yearLabel)}</span>
            ${distStr ? `<span class="mobile-nearby-dist">${escapeHtml(distStr)}</span>` : ''}
          </div>
          <h3 class="mobile-nearby-title">${escapeHtml(p.title)}</h3>
          <div class="mobile-nearby-sub">${escapeHtml([p.albumShortTitle, p.locationName].filter(Boolean).join(' · '))}</div>
        </div>
      `;
      card.addEventListener('click', () => {
        setMobileSheetState('peek');
        map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), 15), { duration: 0.55 });
        openPhotoModal(p, entry.photos);
      });
      frag.appendChild(card);
    }
    mobileDom.nearbyList.innerHTML = '';
    mobileDom.nearbyList.appendChild(frag);
  }

  function renderMobileArchivePickerList(filterQuery = '') {
    if (!mobileDom.archiveList) return;
    const q = filterQuery.trim().toLowerCase();
    const entries = [];
    albumBySlug.forEach((alb, slug) => {
      const opt = ARCHIVE_OPTIONS_META[slug];
      const count = albumPhotoCounts.get(slug) || alb.geolocatedCount || 0;
      const badge = (opt && opt.badge) || slug.slice(0, 5).toUpperCase();
      const title = alb.title || (opt && opt.label) || slug;
      if (q && !`${slug} ${title} ${badge}`.toLowerCase().includes(q)) return;
      entries.push({ slug, title, badge, count });
    });
    entries.sort((a, b) => b.count - a.count);

    const frag = document.createDocumentFragment();
    if (!q) {
      const allRow = document.createElement('button');
      allRow.type = 'button';
      allRow.className = `mobile-archive-row ${state.selectedAlbum === 'all' ? 'active' : ''}`;
      allRow.innerHTML = `
        <span class="mobile-archive-badge">ALL</span>
        <div class="mobile-archive-row-text">
          <div class="mobile-archive-row-title">All Archives (Global Atlas)</div>
          <div class="mobile-archive-row-sub">${getAtlasTotalPhotos().toLocaleString()} geolocated historical photos</div>
        </div>
      `;
      allRow.addEventListener('click', () => {
        selectArchiveFromMobile('all');
      });
      frag.appendChild(allRow);
    }

    entries.slice(0, 260).forEach((item) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = `mobile-archive-row ${state.selectedAlbum === item.slug ? 'active' : ''}`;
      row.innerHTML = `
        <span class="mobile-archive-badge">${escapeHtml(item.badge.slice(0, 5))}</span>
        <div class="mobile-archive-row-text">
          <div class="mobile-archive-row-title">${escapeHtml(item.title)}</div>
          <div class="mobile-archive-row-sub">${item.count.toLocaleString()} photos</div>
        </div>
      `;
      row.addEventListener('click', () => {
        selectArchiveFromMobile(item.slug);
      });
      frag.appendChild(row);
    });

    mobileDom.archiveList.innerHTML = '';
    mobileDom.archiveList.appendChild(frag);
  }

  function selectArchiveFromMobile(slug) {
    closeMobileModals();
    closeMobilePinPeek();
    state.selectedAlbum = slug;
    if (dom.albumFilterSelect) dom.albumFilterSelect.value = slug;
    applyFilters();
    if (slug !== 'all') {
      flyToArchive(slug, 0.8);
    } else if (userLocation && map) {
      map.flyTo([userLocation.lat, userLocation.lng], 13, { duration: 0.7 });
    }
    ensureArchivesForCurrentView();
    scheduleMobileNearbyRender(100);
  }

  function openMobileLayersSheet() {
    if (mobileDom.layersBackdrop) mobileDom.layersBackdrop.hidden = false;
    if (mobileDom.layersSheet) mobileDom.layersSheet.hidden = false;
  }

  function openMobileArchiveSheet() {
    if (mobileDom.archiveSearch) mobileDom.archiveSearch.value = '';
    renderMobileArchivePickerList('');
    if (mobileDom.archiveBackdrop) mobileDom.archiveBackdrop.hidden = false;
    if (mobileDom.archiveSheet) mobileDom.archiveSheet.hidden = false;
  }

  function closeMobileModals() {
    if (mobileDom.layersBackdrop) mobileDom.layersBackdrop.hidden = true;
    if (mobileDom.layersSheet) mobileDom.layersSheet.hidden = true;
    if (mobileDom.archiveBackdrop) mobileDom.archiveBackdrop.hidden = true;
    if (mobileDom.archiveSheet) mobileDom.archiveSheet.hidden = true;
  }

  function bindMobileSheetGestures() {
    if (!mobileDom.sheet || !mobileDom.sheetDragZone) return;
    let startY = 0;
    let startTranslate = 0;
    let currentTranslate = 0;
    let sheetHeight = 0;
    let dragging = false;
    let moved = false;

    const getSnapY = (st) => {
      const h = mobileDom.sheet.offsetHeight || window.innerHeight * 0.86;
      if (st === 'full') return 0;
      if (st === 'half') return h * 0.42;
      return Math.max(0, h - 116);
    };

    mobileDom.sheetDragZone.addEventListener(
      'touchstart',
      (e) => {
        if (e.target.closest('button')) return;
        if (!e.touches || e.touches.length !== 1) return;
        dragging = true;
        moved = false;
        startY = e.touches[0].clientY;
        sheetHeight = mobileDom.sheet.offsetHeight || window.innerHeight * 0.86;
        startTranslate = getSnapY(mobileSheetState);
        currentTranslate = startTranslate;
        mobileDom.sheet.classList.add('dragging');
      },
      { passive: true }
    );

    mobileDom.sheetDragZone.addEventListener(
      'touchmove',
      (e) => {
        if (!dragging || !e.touches || e.touches.length !== 1) return;
        const dy = e.touches[0].clientY - startY;
        if (Math.abs(dy) > 6) moved = true;
        const maxY = Math.max(0, sheetHeight - 96);
        currentTranslate = Math.min(maxY, Math.max(0, startTranslate + dy));
        mobileDom.sheet.style.transform = `translateY(${currentTranslate}px)`;
      },
      { passive: true }
    );

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      mobileDom.sheet.classList.remove('dragging');
      if (!moved) {
        setMobileSheetState(mobileSheetState === 'peek' ? 'half' : 'peek');
        return;
      }
      const ratio = currentTranslate / Math.max(sheetHeight, 1);
      if (ratio < 0.22) {
        setMobileSheetState('full');
      } else if (ratio < 0.65) {
        setMobileSheetState('half');
      } else {
        setMobileSheetState('peek');
      }
    };

    mobileDom.sheetDragZone.addEventListener('touchend', endDrag, { passive: true });
    mobileDom.sheetDragZone.addEventListener('touchcancel', endDrag, { passive: true });

    // Desktop/click fallback on header drag zone
    mobileDom.sheetDragZone.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      if (moved) return;
      setMobileSheetState(mobileSheetState === 'peek' ? 'half' : 'peek');
    });
  }

  function bindModalTouchSwipe() {
    if (!dom.inspectorStage) return;
    let sx = 0;
    let sy = 0;
    let tracking = false;

    dom.inspectorStage.addEventListener(
      'touchstart',
      (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        if (e.target.closest('#pip-wipe-divider, #pip-controls-dock, #stage-mode-switcher, button')) {
          tracking = false;
          return;
        }
        if (dom.inspectorImg && dom.inspectorImg.classList.contains('zoomed')) {
          tracking = false;
          return;
        }
        tracking = true;
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
      },
      { passive: true }
    );

    dom.inspectorStage.addEventListener(
      'touchend',
      (e) => {
        if (!tracking || !e.changedTouches || e.changedTouches.length !== 1) return;
        tracking = false;
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          stepModalPhoto(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );
  }

  function initMobilePwa() {
    // Register PWA Service Worker
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    // Listen for Android Chrome "Install App" prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (mobileDom.installBtn) {
        mobileDom.installBtn.hidden = false;
      }
    });

    if (mobileDom.installBtn) {
      mobileDom.installBtn.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice.catch(() => null);
        deferredInstallPrompt = null;
        mobileDom.installBtn.hidden = true;
      });
    }

    // Mobile search bar synced to core state
    if (mobileDom.searchInput) {
      mobileDom.searchInput.addEventListener('input', () => {
        const val = mobileDom.searchInput.value;
        if (mobileDom.searchClear) mobileDom.searchClear.hidden = !val;
        if (dom.searchInput) dom.searchInput.value = val;
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
          state.searchQuery = val;
          applyFilters();
          ensureArchivesForCurrentView();
        }, 160);
      });
    }

    if (mobileDom.searchClear) {
      mobileDom.searchClear.addEventListener('click', () => {
        if (mobileDom.searchInput) mobileDom.searchInput.value = '';
        mobileDom.searchClear.hidden = true;
        if (dom.searchInput) dom.searchInput.value = '';
        state.searchQuery = '';
        applyFilters();
      });
    }

    // Mobile Era Chips & Quick Filters
    if (mobileDom.filterChips) {
      mobileDom.filterChips.addEventListener('click', (e) => {
        const eraBtn = e.target.closest('.mobile-era-chip');
        if (eraBtn && eraBtn.dataset.era) {
          const era = eraBtn.dataset.era;
          state.selectedEra = era;
          mobileDom.filterChips.querySelectorAll('.mobile-era-chip').forEach((b) => {
            b.classList.toggle('active', b.dataset.era === era);
          });
          if (dom.eraPills) {
            dom.eraPills.querySelectorAll('.era-pill').forEach((p) => {
              p.classList.toggle('active', p.dataset.era === era);
            });
          }
          applyFilters();
          ensureArchivesForCurrentView();
        }
      });
    }

    if (mobileDom.nearMeChip) {
      mobileDom.nearMeChip.addEventListener('click', () => requestUserLocation(true));
    }
    if (mobileDom.locateFab) {
      mobileDom.locateFab.addEventListener('click', () => requestUserLocation(true));
    }
    if (mobileDom.gpsCtaBtn) {
      mobileDom.gpsCtaBtn.addEventListener('click', () => requestUserLocation(true));
    }

    if (mobileDom.alignedChip) {
      mobileDom.alignedChip.addEventListener('click', () => {
        if (dom.alignedFilterBtn) {
          dom.alignedFilterBtn.click();
          mobileDom.alignedChip.classList.toggle('active', state.alignedOnly);
          mobileDom.alignedChip.setAttribute('aria-pressed', state.alignedOnly ? 'true' : 'false');
        }
      });
    }

    // Mobile Layers & Archive Picker Sheets
    if (mobileDom.layersFab) {
      mobileDom.layersFab.addEventListener('click', openMobileLayersSheet);
    }
    if (mobileDom.layersClose) {
      mobileDom.layersClose.addEventListener('click', closeMobileModals);
    }
    if (mobileDom.layersBackdrop) {
      mobileDom.layersBackdrop.addEventListener('click', closeMobileModals);
    }

    document.querySelectorAll('.mobile-layer-card').forEach((card) => {
      card.addEventListener('click', () => {
        const lyrs = card.dataset.layer;
        if (lyrs) setGoogleTileLayer(lyrs);
      });
    });

    if (mobileDom.pinModeAll && mobileDom.pinModeGrouped) {
      mobileDom.pinModeAll.addEventListener('click', () => {
        state.pinMode = 'all';
        mobileDom.pinModeAll.classList.add('active');
        mobileDom.pinModeGrouped.classList.remove('active');
        if (dom.modeAllPinsBtn) dom.modeAllPinsBtn.classList.add('active');
        if (dom.modeClusteredBtn) dom.modeClusteredBtn.classList.remove('active');
        renderMapPins();
      });
      mobileDom.pinModeGrouped.addEventListener('click', () => {
        state.pinMode = 'landmark';
        mobileDom.pinModeGrouped.classList.add('active');
        mobileDom.pinModeAll.classList.remove('active');
        if (dom.modeClusteredBtn) dom.modeClusteredBtn.classList.add('active');
        if (dom.modeAllPinsBtn) dom.modeAllPinsBtn.classList.remove('active');
        renderMapPins();
      });
    }

    if (mobileDom.archiveBtn) {
      mobileDom.archiveBtn.addEventListener('click', openMobileArchiveSheet);
    }
    if (mobileDom.archiveClose) {
      mobileDom.archiveClose.addEventListener('click', closeMobileModals);
    }
    if (mobileDom.archiveBackdrop) {
      mobileDom.archiveBackdrop.addEventListener('click', closeMobileModals);
    }
    if (mobileDom.archiveSearch) {
      mobileDom.archiveSearch.addEventListener('input', () => {
        renderMobileArchivePickerList(mobileDom.archiveSearch.value);
      });
    }

    // Mobile City Quick-Jumps
    if (mobileDom.cityChips) {
      mobileDom.cityChips.addEventListener('click', (e) => {
        const btn = e.target.closest('.mobile-city-chip');
        if (!btn || !btn.dataset.jump || !map) return;
        const [lat, lng, z] = btn.dataset.jump.split(',').map(Number);
        closeMobilePinPeek();
        setMobileSheetState('peek');
        map.flyTo([lat, lng], z || 13, { duration: 0.7 });
      });
    }

    // Selected Pin Peek Card interactions
    if (mobileDom.peekClose) {
      mobileDom.peekClose.addEventListener('click', (e) => {
        e.stopPropagation();
        closeMobilePinPeek();
      });
    }
    if (mobileDom.peekMain) {
      mobileDom.peekMain.addEventListener('click', () => {
        if (mobilePeekPhoto) {
          openPhotoModal(mobilePeekPhoto, mobilePeekList);
        }
      });
    }
    if (mobileDom.peekOpenBtn) {
      mobileDom.peekOpenBtn.addEventListener('click', () => {
        if (mobilePeekPhoto) {
          openPhotoModal(mobilePeekPhoto, mobilePeekList);
        }
      });
    }
    if (mobileDom.peekShareBtn) {
      mobileDom.peekShareBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (mobilePeekPhoto) {
          sharePhotoLink(mobilePeekPhoto, mobileDom.peekShareBtn);
        }
      });
    }
    if (mobileDom.inspectorShareBtn) {
      mobileDom.inspectorShareBtn.addEventListener('click', () => {
        if (state.selectedPhoto) {
          sharePhotoLink(
            state.selectedPhoto,
            mobileDom.inspectorShareBtn,
            mobileDom.inspectorShareLabel
          );
        }
      });
    }

    bindMobileSheetGestures();
    bindModalTouchSwipe();

    // If user previously granted Geolocation permission, automatically center on them at startup
    // (unless opening a shared deep-link to a specific location or photo!)
    if (
      isMobileViewport() &&
      !pendingDeepLink &&
      navigator.permissions &&
      navigator.permissions.query
    ) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((perm) => {
          if (perm.state === 'granted') {
            requestUserLocation(true);
          }
        })
        .catch(() => {});
    }
  }

  // Bootstrap Application
  function init() {
    if (dom.alignedCountBadge) dom.alignedCountBadge.textContent = alignedPhotos.length.toLocaleString();
    updateHeaderSummary();
    updateAlbumCountBadges();

    initMap();
    bindEvents();
    initMobilePwa();

    // Start with the sidebar drawer collapsed on mobile so the map is immediately visible
    if (isMobileViewport()) {
      setSidebarCollapsed(true);
    }

    if (pendingDeepLink && !pendingDeepLink.photoId && pendingDeepLink.album) {
      state.selectedAlbum = pendingDeepLink.album;
      if (dom.albumFilterSelect) dom.albumFilterSelect.value = pendingDeepLink.album;
    }

    applyFilters();
    tryResolvePendingDeepLink();
    loadExternalArchives();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
