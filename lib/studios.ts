export type LocationId = "lodha-belmondo" | "vishal-nagar";

export type Location = {
  id: LocationId;
  name: string;
  short: string;
  persona: string;
  headline: string;
  description: string;
  address: string;
  mapsUrl: string;
  coords: { lat: number; lng: number };
  proximity: { label: string; time: string }[];
  cover: string;
  coverAlt: string;
};

export type StudioImage = { src: string; alt: string; caption: string };

export type FloorZone = {
  id: string;
  label: string;
  detail: string;
  // Rectangle on a 100 x 64 floor-plan grid.
  x: number;
  y: number;
  w: number;
  h: number;
};

export type Studio = {
  slug: string;
  code: string;
  name: string;
  location: LocationId;
  tagline: string;
  description: string;
  rate: number; // base nightly rate in INR, before GST
  weekendPremium: number; // multiplier applied to Fri/Sat nights (1 = none)
  sqft: number;
  maxGuests: number;
  bed: string;
  view: string;
  floor: string;
  tags: string[];
  amenities: string[];
  images: StudioImage[];
  zones: FloorZone[];
};

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const LOCATIONS: Record<LocationId, Location> = {
  "lodha-belmondo": {
    id: "lodha-belmondo",
    name: "Lodha Belmondo",
    short: "Belmondo",
    persona: "The Resort Sanctuary",
    headline: "Fairways at dawn. River light by evening.",
    description:
      "Three resort studios inside a gated township of manicured greens, set back from the Mumbai–Pune Expressway. Built for unhurried weekends, executive retreats and the kind of quiet the city forgets to offer.",
    address: "Lodha Belmondo, Gahunje, off Mumbai–Pune Expressway, Pune 412101",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Lodha+Belmondo+Gahunje+Pune",
    coords: { lat: 18.6782, lng: 73.7105 },
    proximity: [
      { label: "Mumbai–Pune Expressway", time: "4 min" },
      { label: "Hinjewadi Phase 3", time: "25 min" },
      { label: "Lonavala", time: "40 min" },
      { label: "Pune Airport", time: "55 min" },
    ],
    cover: u("1587174486073-ae5e5cff23aa"),
    coverAlt: "A golf ball resting at the lip of a manicured green at golden hour",
  },
  "vishal-nagar": {
    id: "vishal-nagar",
    name: "Vishal Nagar",
    short: "Vishal Nagar",
    persona: "The Urban Hub",
    headline: "Ten minutes to Baner. A world away from the noise.",
    description:
      "Six executive studios on a leafy Pimple Nilakh lane, tuned for founders, consultants and long-stay professionals. Fibre internet, an actual desk, and Hinjewadi within an easy commute.",
    address: "Vishal Nagar, Pimple Nilakh, Pune 411027",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Vishal+Nagar+Pimple+Nilakh+Pune",
    coords: { lat: 18.5793, lng: 73.7898 },
    proximity: [
      { label: "Baner High Street", time: "10 min" },
      { label: "Hinjewadi IT Park", time: "20 min" },
      { label: "Balewadi High Street", time: "12 min" },
      { label: "Pune Airport", time: "40 min" },
    ],
    cover: u("1497366811353-6870744d04b2"),
    coverAlt: "A calm, light-filled workspace with floor-to-ceiling windows",
  },
};

// Three floor-plan archetypes, reused with per-studio copy.
const plan = {
  resort: (bath: string, lounge: string, terrace: string): FloorZone[] => [
    { id: "sleep", label: "Sleeping alcove", detail: "King bed dressed in 400-thread-count Egyptian cotton, blackout drapery and bedside reading lights.", x: 4, y: 4, w: 42, h: 34 },
    { id: "lounge", label: "Lounge", detail: lounge, x: 48, y: 4, w: 48, h: 34 },
    { id: "bath", label: "Bath", detail: bath, x: 4, y: 40, w: 28, h: 20 },
    { id: "pantry", label: "Pantry", detail: "Nespresso, induction hob, fridge and a curated welcome hamper.", x: 34, y: 40, w: 22, h: 20 },
    { id: "terrace", label: "Terrace", detail: terrace, x: 58, y: 40, w: 38, h: 20 },
  ],
  urban: (desk: string, bath: string): FloorZone[] => [
    { id: "sleep", label: "Bed", detail: "Queen or king orthopaedic mattress, hotel-grade linen changed every third day on long stays.", x: 4, y: 4, w: 38, h: 30 },
    { id: "work", label: "Workspace", detail: desk, x: 44, y: 4, w: 52, h: 22 },
    { id: "kitchen", label: "Kitchenette", detail: "Two-burner induction, microwave, full-size fridge and everyday cookware.", x: 44, y: 28, w: 26, h: 32 },
    { id: "bath", label: "Bath", detail: bath, x: 4, y: 36, w: 38, h: 24 },
    { id: "entry", label: "Entry", detail: "Smart lock with a PIN issued on the morning of arrival. No front-desk queue.", x: 72, y: 28, w: 24, h: 32 },
  ],
};

export const STUDIOS: Studio[] = [
  {
    slug: "the-fairway-suite",
    code: "BLM · 01",
    name: "The Fairway Suite",
    location: "lodha-belmondo",
    tagline: "A first-floor sanctuary opening straight onto the ninth green.",
    description:
      "Walnut panelling, a low-slung linen lounge and floor-to-ceiling glass framing the fairway. Mornings begin with mist on the grass; evenings end on the terrace with the course lit amber.",
    rate: 14500,
    weekendPremium: 1.15,
    sqft: 620,
    maxGuests: 2,
    bed: "King bed",
    view: "Golf course",
    floor: "Ground floor, garden level",
    tags: ["Golf course view", "Private terrace", "Rain shower"],
    amenities: ["Private terrace", "Rain shower", "Nespresso bar", "65\" OLED", "Bose sound", "Clubhouse access"],
    images: [
      { src: u("1611892440504-42a792e24d32"), alt: "A walnut-panelled bedroom with soft amber lighting", caption: "The sleeping alcove, after dusk" },
      { src: u("1590490360182-c33d57733427"), alt: "A dark, warmly lit suite with a king bed", caption: "Turned down for the evening" },
      { src: u("1593111774240-d529f12cf4bb"), alt: "Close-cut green turf with a golf ball", caption: "Ninth green, thirty steps away" },
      { src: u("1600488999585-e4364713b90a"), alt: "A marble bathroom with a freestanding tub", caption: "Marble bath with rain shower" },
      { src: u("1598928506311-c55ded91a20c"), alt: "A warm, refined lounge with soft seating", caption: "The lounge, facing the fairway" },
    ],
    zones: plan.resort(
      "Italian marble, rain shower and Forest Essentials amenities.",
      "Linen lounge, reading lamp and a 65-inch OLED with Bose sound.",
      "Private terrace with two loungers facing the ninth green."
    ),
  },
  {
    slug: "the-pavilion-studio",
    code: "BLM · 02",
    name: "The Pavilion Studio",
    location: "lodha-belmondo",
    tagline: "Clubhouse-adjacent calm, a short stroll from pool and spa.",
    description:
      "Soft stone tones, a deep window seat and a writing desk that looks out over the pavilion lawns. The studio for weekends that oscillate between the spa, the pool and a long afternoon nap.",
    rate: 11800,
    weekendPremium: 1.15,
    sqft: 540,
    maxGuests: 2,
    bed: "King bed",
    view: "Pavilion lawns",
    floor: "Second floor",
    tags: ["Steps to the spa", "Window seat", "Weekend retreat"],
    amenities: ["Window seat", "Spa access", "Pool access", "Nespresso bar", "55\" smart TV", "Writing desk"],
    images: [
      { src: u("1566665797739-1674de7a421a"), alt: "A serene hotel-style bedroom in muted stone tones", caption: "Stone, linen and low light" },
      { src: u("1582719478250-c89cae4dc85b"), alt: "A crisp white king bed with soft pillows", caption: "King bed, hotel-grade linen" },
      { src: u("1600607687920-4e2a09cf159d"), alt: "A modern bathroom with dark stone tiles", caption: "The bath, in honed stone" },
      { src: u("1566073771259-6a8506099945"), alt: "A resort pool lined with loungers", caption: "The clubhouse pool" },
      { src: u("1544161515-4ab6ce6db874"), alt: "A spa treatment in progress", caption: "Spa, a two-minute walk" },
    ],
    zones: plan.resort(
      "Honed stone, walk-in shower and heated towel rail.",
      "Deep window seat and a writing desk facing the lawns.",
      "Juliet balcony over the pavilion lawns."
    ),
  },
  {
    slug: "the-horizon-loft",
    code: "BLM · 03",
    name: "The Horizon Loft",
    location: "lodha-belmondo",
    tagline: "Top-floor loft with double-height glass and a river-facing horizon.",
    description:
      "Our most generous resort studio. A double-height living volume, a mezzanine bed and a long view west toward the river and hills. Sunsets here are the main event.",
    rate: 16900,
    weekendPremium: 1.15,
    sqft: 780,
    maxGuests: 3,
    bed: "King bed + daybed",
    view: "River and hills",
    floor: "Top floor, double-height",
    tags: ["River view", "Double-height", "Sleeps 3"],
    amenities: ["Double-height glass", "Mezzanine bed", "Daybed", "Soaking tub", "Bose sound", "Clubhouse access"],
    images: [
      { src: u("1617104678098-de229db51175"), alt: "A dark, architectural bedroom with dramatic lighting", caption: "The mezzanine, lit low" },
      { src: u("1578683010236-d716f9a3f461"), alt: "A refined hotel bedroom with warm accents", caption: "Morning on the upper level" },
      { src: u("1616486338812-3dadae4b4ace"), alt: "A tall, light-filled living space with layered textures", caption: "The double-height living volume" },
      { src: u("1620626011761-996317b8d101"), alt: "A minimalist bathroom with a soaking tub", caption: "Soaking tub by the glass" },
      { src: u("1542314831-068cd1dbfeeb"), alt: "A pool glowing at night beside a resort building", caption: "The township after dark" },
    ],
    zones: plan.resort(
      "Freestanding soaking tub, twin vanities and rain shower.",
      "Double-height living volume with a daybed that sleeps a third guest.",
      "West-facing balcony for river sunsets."
    ),
  },
  {
    slug: "nova-apex-01",
    code: "APEX · 01",
    name: "The Atelier",
    location: "vishal-nagar",
    tagline: "A founder's studio: a real desk, real light, and nothing in the way.",
    description:
      "Graphite walls, an oak desk set against the window and acoustic drapery that turns calls into quiet. Built for the week you need to get serious work done and still sleep well.",
    rate: 7400,
    weekendPremium: 1,
    sqft: 460,
    maxGuests: 2,
    bed: "King bed",
    view: "Tree-lined lane",
    floor: "Third floor",
    tags: ["300 Mbps fibre", "Oak work desk", "Monthly stays"],
    amenities: ["300 Mbps fibre", "Ergonomic chair", "27\" monitor", "Kitchenette", "Smart lock", "Weekly housekeeping"],
    images: [
      { src: u("1616594039964-ae9021a400a0"), alt: "A moody bedroom with graphite walls and soft lighting", caption: "Graphite and warm oak" },
      { src: u("1497366811353-6870744d04b2"), alt: "A focused workspace by a large window", caption: "The desk, by the window" },
      { src: u("1600489000022-c2086d79f9d4"), alt: "A dark, modern kitchenette", caption: "Kitchenette in matte black" },
      { src: u("1600566752355-35792bedcfea"), alt: "A clean, modern bathroom", caption: "Walk-in rain shower" },
    ],
    zones: plan.urban(
      "Oak desk, Herman Miller-class chair, 27-inch monitor and 300 Mbps fibre on a dedicated line.",
      "Walk-in rain shower with Forest Essentials amenities."
    ),
  },
  {
    slug: "nova-apex-02",
    code: "APEX · 02",
    name: "The Meridian",
    location: "vishal-nagar",
    tagline: "Corner studio with two walls of glass and a long afternoon light.",
    description:
      "A corner plan that catches the sun from noon to dusk. Stone-washed linens, a breakfast counter, and a workspace angled toward the light. Effortless for a week, natural for a month.",
    rate: 7900,
    weekendPremium: 1,
    sqft: 490,
    maxGuests: 2,
    bed: "King bed",
    view: "Corner, dual aspect",
    floor: "Fourth floor, corner",
    tags: ["Corner glass", "Breakfast counter", "300 Mbps fibre"],
    amenities: ["Dual-aspect glass", "300 Mbps fibre", "Breakfast counter", "Washer-dryer", "Smart lock", "Weekly housekeeping"],
    images: [
      { src: u("1617098900591-3f90928e8c54"), alt: "A dark bedroom with warm bedside lighting", caption: "Low light, high thread count" },
      { src: u("1524758631624-e2822e304c36"), alt: "A sunlit workspace with plants", caption: "Desk angled to the afternoon" },
      { src: u("1622372738946-62e02505feb3"), alt: "A dark kitchen with wood accents", caption: "Breakfast counter" },
      { src: u("1584622650111-993a426fbf0a"), alt: "A pale stone bathroom", caption: "The bath in pale stone" },
    ],
    zones: plan.urban(
      "Corner desk with dual-aspect daylight, 300 Mbps fibre and a second-screen dock.",
      "Pale stone bath with a washer-dryer tucked behind joinery."
    ),
  },
  {
    slug: "nova-apex-03",
    code: "APEX · 03",
    name: "The Graphite",
    location: "vishal-nagar",
    tagline: "Monochrome, minimal and tuned for deep focus.",
    description:
      "Charcoal plaster, blackened steel and a single sculptural lamp. The Graphite strips the room to its essentials so your attention stays on the work, the book or the rest.",
    rate: 6900,
    weekendPremium: 1,
    sqft: 420,
    maxGuests: 2,
    bed: "Queen bed",
    view: "Courtyard",
    floor: "Second floor",
    tags: ["Quiet courtyard side", "Blackout drapery", "Best value"],
    amenities: ["300 Mbps fibre", "Blackout drapery", "Kitchenette", "Smart lock", "55\" smart TV", "Weekly housekeeping"],
    images: [
      { src: u("1618773928121-c32242e63f39"), alt: "A minimal, softly lit hotel bedroom", caption: "Pared back to the essentials" },
      { src: u("1600607687939-ce8a6c25118c"), alt: "A modern living space in neutral tones", caption: "Lounge corner" },
      { src: u("1600210492486-724fe5c67fb0"), alt: "A modern open kitchen", caption: "Kitchenette" },
      { src: u("1552321554-5fefe8c9ef14"), alt: "A bright bathroom with a modern vanity", caption: "Bath and vanity" },
    ],
    zones: plan.urban(
      "Compact steel-and-oak desk facing the courtyard, 300 Mbps fibre.",
      "Monochrome bath with a rain shower and backlit mirror."
    ),
  },
  {
    slug: "nova-apex-04",
    code: "APEX · 04",
    name: "The Linden",
    location: "vishal-nagar",
    tagline: "Deep green walls, brass detailing and a view into the treetops.",
    description:
      "Named for the trees outside its window. Forest-green walls, brushed brass and a velvet reading chair make The Linden the warmest of the six and the favourite of our long-stay guests.",
    rate: 8600,
    weekendPremium: 1,
    sqft: 510,
    maxGuests: 2,
    bed: "King bed",
    view: "Treetop canopy",
    floor: "Fifth floor",
    tags: ["Treetop view", "Reading chair", "Long-stay favourite"],
    amenities: ["300 Mbps fibre", "Velvet reading chair", "Full kitchenette", "Washer-dryer", "Smart lock", "Twice-weekly housekeeping"],
    images: [
      { src: u("1631049307264-da0ec9d70304"), alt: "A calm bedroom with a crisp made bed", caption: "King bed beneath the canopy" },
      { src: u("1615873968403-89e068629265"), alt: "A living room with deep green walls", caption: "Forest green and brass" },
      { src: u("1556911220-bff31c812dba"), alt: "A modern kitchen with clean lines", caption: "Full kitchenette" },
      { src: u("1600566753086-00f18fb6b3ea"), alt: "A refined living space with soft daylight", caption: "Afternoon in the lounge" },
    ],
    zones: plan.urban(
      "Walnut desk beneath the window, 300 Mbps fibre and a brass task lamp.",
      "Bath with walk-in shower and heated towel rail."
    ),
  },
  {
    slug: "nova-apex-05",
    code: "APEX · 05",
    name: "The Ardent",
    location: "vishal-nagar",
    tagline: "Warm timber, a statement bed and an easy rhythm for longer stays.",
    description:
      "Built around a timber headboard wall and a generous wardrobe for those who arrive with more than a weekend bag. A natural pick for project consultants on a two- to six-week stint.",
    rate: 9200,
    weekendPremium: 1,
    sqft: 540,
    maxGuests: 2,
    bed: "King bed",
    view: "Garden side",
    floor: "Sixth floor",
    tags: ["Walk-in wardrobe", "300 Mbps fibre", "Monthly stays"],
    amenities: ["Walk-in wardrobe", "300 Mbps fibre", "Full kitchenette", "Washer-dryer", "Smart lock", "Twice-weekly housekeeping"],
    images: [
      { src: u("1595526114035-0d45ed16cfbf"), alt: "A warm bedroom with timber accents", caption: "The timber headboard wall" },
      { src: u("1618221195710-dd6b41faaea6"), alt: "A refined living room with warm tones", caption: "Lounge and reading nook" },
      { src: u("1484154218962-a197022b5858"), alt: "A bright, modern kitchen", caption: "Kitchen, fully equipped" },
      { src: u("1600566753190-17f0baa2a6c3"), alt: "A modern home at night with warm windows", caption: "Home, after a long day" },
    ],
    zones: plan.urban(
      "Generous desk with two-screen capacity, 300 Mbps fibre and a document printer on request.",
      "Bath with walk-in wardrobe directly adjoining."
    ),
  },
  {
    slug: "nova-apex-06",
    code: "APEX · 06",
    name: "The Penthouse Studio",
    location: "vishal-nagar",
    tagline: "The top-floor flagship. Sky, skyline and a private terrace.",
    description:
      "The crown of Vishal Nagar. A top-floor studio with a private terrace, a dining table that seats four and the best sunset over the western ridges. Host a working dinner or simply have the sky to yourself.",
    rate: 11500,
    weekendPremium: 1,
    sqft: 680,
    maxGuests: 3,
    bed: "King bed + sofa bed",
    view: "Skyline and ridge",
    floor: "Top floor, private terrace",
    tags: ["Private terrace", "Sleeps 3", "Skyline view"],
    amenities: ["Private terrace", "Dining for four", "300 Mbps fibre", "Full kitchen", "Bose sound", "Daily housekeeping"],
    images: [
      { src: u("1605346434674-a440ca4dc4c0"), alt: "A luxurious bedroom with a large bed and soft lighting", caption: "The penthouse bedroom" },
      { src: u("1615529182904-14819c35db37"), alt: "A designer sofa in a refined living room", caption: "Living and dining" },
      { src: u("1600121848594-d8644e57abab"), alt: "A modern kitchen with an island", caption: "Full kitchen" },
      { src: u("1617806118233-18e1de247200"), alt: "A dining table set for four beneath a sculptural pendant", caption: "Dining for four" },
    ],
    zones: plan.urban(
      "Dining table for four that doubles as a working table, 300 Mbps fibre.",
      "Spa-style bath with a soaking tub and terrace access."
    ),
  },
];

export function getStudio(slug: string) {
  return STUDIOS.find((s) => s.slug === slug);
}

export function studiosByLocation(location: LocationId) {
  return STUDIOS.filter((s) => s.location === location);
}

export const HERO_IMAGE = {
  src: u("1600607687939-ce8a6c25118c"),
  alt: "A softly lit, architect-designed living space at dusk",
};

export const AMENITY_IMAGES = {
  linens: u("1631049552057-403cdb8f0658"),
  checkin: u("1600566753376-12c8ab7fb75b"),
  wifi: u("1497366216548-37526070297c"),
  interiors: u("1618219908412-a29a1bb7b86e"),
  housekeeping: u("1629140727571-9b5c6f6267b4"),
  coffee: u("1495474472287-4d71bcdd2085"),
  pool: u("1571896349842-33c89424de2d"),
  spa: u("1540555700478-4be289fbecef"),
  lake: u("1445019980597-93fa8acb246c"),
};
