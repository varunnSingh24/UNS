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
  /** Photographs of the surroundings, shown on each studio page. */
  galleryTitle: string;
  gallery: StudioImage[];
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
  view?: string; // only where a photograph shows it
  floor: string;
  tags: string[];
  amenities: string[];
  images: StudioImage[];
  zones: FloorZone[];
};

// Photographs live in photos/ and are built into public/photos by `npm run photos`.
const p = (name: string) => `/photos/${name}.webp`;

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
    cover: p("belmondo/pool"),
    coverAlt: "The palm-lined pool at Lodha Belmondo glowing at dusk, with the towers behind",
    galleryTitle: "On the grounds",
    gallery: [
      { src: p("belmondo/golf"), alt: "A golf green and bunker under a pink sunset sky", caption: "The greens at last light" },
      { src: p("belmondo/boating"), alt: "Pedal boats moored at a wooden jetty at sunset, with the towers across the water", caption: "Pedal boats on the water" },
      { src: p("belmondo/horse"), alt: "A chestnut horse at a white paddock rail", caption: "Mornings at the paddock" },
      { src: p("belmondo/pool"), alt: "A long pool lined with lit palms at dusk", caption: "The pool after sunset" },
      { src: p("belmondo/jetty"), alt: "Guests in life jackets walking out along a wooden jetty", caption: "Out along the jetty" },
      { src: p("belmondo/clubhouse"), alt: "Garden seating beside a lawn, with the lit clubhouse behind", caption: "The clubhouse lawn" },
      { src: p("belmondo/snooker"), alt: "A full-size snooker table in a wood-panelled room", caption: "A frame of snooker" },
      { src: p("belmondo/gym"), alt: "A gym with weights, treadmills and garden-facing windows", caption: "The gym" },
      { src: p("belmondo/table-tennis"), alt: "A table tennis table in a warmly lit games room", caption: "Table tennis" },
      { src: p("belmondo/games-room"), alt: "A foosball table with table tennis and board games behind", caption: "The games room" },
      { src: p("belmondo/paddock"), alt: "Two bay horses standing beneath the trees", caption: "Horses in the shade" },
      { src: p("belmondo/lake"), alt: "A yellow pedal boat beside a jetty on still water at sunset", caption: "Still water, golden hour" },
      { src: p("belmondo/gym-2"), alt: "A row of treadmills facing a wall of greenery", caption: "Treadmills with a green view" },
      { src: p("belmondo/billiards"), alt: "A pool table beside two red wingback chairs", caption: "The billiards room" },
    ],
  },
  "vishal-nagar": {
    id: "vishal-nagar",
    name: "Vishal Nagar",
    short: "Vishal Nagar",
    persona: "The Urban Hub",
    headline: "Ten minutes to Baner. A world away from the noise.",
    description:
      "Six executive studios on a leafy Pimple Nilakh lane, made for founders, consultants and long-stay professionals. Fibre internet, a proper kitchen, good food around the corner, and Hinjewadi within an easy commute.",
    address: "Vishal Nagar, Pimple Nilakh, Pune 411027",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Vishal+Nagar+Pimple+Nilakh+Pune",
    coords: { lat: 18.5793, lng: 73.7898 },
    proximity: [
      { label: "Baner High Street", time: "10 min" },
      { label: "Hinjewadi IT Park", time: "20 min" },
      { label: "Balewadi High Street", time: "12 min" },
      { label: "Pune Airport", time: "40 min" },
    ],
    cover: p("penthouse/living"),
    coverAlt: "A lamplit living room with a charcoal sofa and pinstriped wall at Vishal Nagar",
    galleryTitle: "Around the corner",
    gallery: [
      { src: p("vishal-nagar/july7"), alt: "The arched, lantern-lit entrance to July 7", caption: "July 7" },
      { src: p("vishal-nagar/azurro"), alt: "A Mediterranean-style courtyard with a mural and lit staircase at Azurro", caption: "Azurro" },
      { src: p("vishal-nagar/durga"), alt: "The leafy, lit front of Café Durga at night", caption: "Café Durga" },
      { src: p("vishal-nagar/chinese-wok"), alt: "The Chinese Wok restaurant behind a row of potted plants", caption: "The Chinese Wok" },
      { src: p("vishal-nagar/ashoka"), alt: "The red illuminated sign of Ashoka Resto Bar", caption: "Ashoka Resto Bar" },
      { src: p("vishal-nagar/bajirao"), alt: "The glowing sign of Bajirao above a stone water wall", caption: "Bajirao" },
      { src: p("vishal-nagar/evening-walk"), alt: "A tree-lined pavement under street lights", caption: "An evening walk" },
    ],
  },
};

// Schematic plans (not to scale). Zones describe what the photographs show.
type PlanCopy = { bedroom: string; living: string; kitchen: string; bath: string; balcony?: string };
function plan(c: PlanCopy): FloorZone[] {
  if (c.balcony)
    return [
      { id: "living", label: "Living room", detail: c.living, x: 48, y: 4, w: 48, h: 34 },
      { id: "bedroom", label: "Bedroom", detail: c.bedroom, x: 4, y: 4, w: 42, h: 34 },
      { id: "kitchen", label: "Kitchen", detail: c.kitchen, x: 34, y: 40, w: 22, h: 20 },
      { id: "bath", label: "Bath", detail: c.bath, x: 4, y: 40, w: 28, h: 20 },
      { id: "balcony", label: "Balcony", detail: c.balcony, x: 58, y: 40, w: 38, h: 20 },
    ];
  return [
    { id: "living", label: "Living room", detail: c.living, x: 44, y: 4, w: 52, h: 34 },
    { id: "bedroom", label: "Bedroom", detail: c.bedroom, x: 4, y: 4, w: 38, h: 34 },
    { id: "kitchen", label: "Kitchen", detail: c.kitchen, x: 44, y: 40, w: 52, h: 20 },
    { id: "bath", label: "Bath", detail: c.bath, x: 4, y: 40, w: 38, h: 20 },
  ];
}

const VN_KITCHEN = "A long granite counter, sink and full run of cupboards against a timber-look wall.";
const VN_BATH = "Private bath with fresh towels and toiletries.";

export const STUDIOS: Studio[] = [
  {
    slug: "the-fairway-suite",
    code: "BLM · 01",
    name: "The Fairway Suite",
    location: "lodha-belmondo",
    tagline: "Sunset from the balcony, city lights from the sofa.",
    description:
      "A long, warmly lit living room runs from a breakfast bar at one end to a balcony at the other, where two chairs face the hills. The bedroom is calm and generous, with a king bed, soft pendant light and a proper desk by the window.",
    rate: 14500,
    weekendPremium: 1.15,
    sqft: 620,
    maxGuests: 2,
    bed: "King bed",
    view: "Hills and city lights",
    floor: "Tenth floor",
    tags: ["Sunset balcony", "Work desk", "Full kitchen"],
    amenities: ["Private balcony", "Desk & ergonomic chair", "Breakfast bar for three", "Full kitchen", "Smart TV", "Rain shower"],
    images: [
      { src: p("fairway/living"), alt: "A living room with a deep brown chesterfield sofa, opening onto a balcony with a city view", caption: "The living room, opening to the balcony" },
      { src: p("fairway/bedroom"), alt: "A king bed with a cream and gold headboard between two brass pendant lights", caption: "King bed, pressed and ready" },
      { src: p("fairway/balcony"), alt: "Two chairs on a balcony facing hills and city lights at sunset", caption: "Two chairs, one sunset" },
      { src: p("fairway/desk"), alt: "A bedroom with a desk and ergonomic chair beside the window", caption: "A desk by the window" },
      { src: p("fairway/lounge"), alt: "The living room looking towards a breakfast bar with three tan leather stools", caption: "Towards the breakfast bar" },
      { src: p("fairway/kitchen"), alt: "An open kitchen with a black granite counter, gas hob and fridge", caption: "A kitchen to actually cook in" },
      { src: p("fairway/bathroom"), alt: "A stone-tiled bathroom with a backlit mirror and rain shower", caption: "Stone, soft light, rain shower" },
      { src: p("fairway/bedroom-2"), alt: "The bed looking towards the wardrobe and a backlit dressing mirror", caption: "Wardrobe and dressing mirror" },
    ],
    zones: plan({
      living: "Chesterfield sofa, smart TV and warm cove lighting, with the balcony at one end and the breakfast bar at the other.",
      bedroom: "King bed with brass pendant lights, a desk with an ergonomic chair, wardrobe and a backlit dressing mirror.",
      kitchen: "Gas hob, fridge, water purifier and a granite breakfast bar with three stools.",
      bath: "Stone-tiled, with a rain shower and backlit mirror.",
      balcony: "Two chairs facing the hills. Best at sunset.",
    }),
  },
  {
    slug: "the-pavilion-studio",
    code: "BLM · 02",
    name: "The Pavilion Studio",
    location: "lodha-belmondo",
    tagline: "Bright, easy and surrounded by green.",
    description:
      "A light-filled home above the treetops. Take your coffee to the balcony, make breakfast at the counter, and wake to a wide green view from the bedroom window. The simplest of our Belmondo stays, and an easy one to love.",
    rate: 11800,
    weekendPremium: 1.15,
    sqft: 540,
    maxGuests: 2,
    bed: "King bed",
    view: "Treetops and towers",
    floor: "Eighth floor",
    tags: ["Treetop balcony", "Breakfast counter", "Weekend retreat"],
    amenities: ["Private balcony", "Treetop views", "Breakfast counter", "Equipped kitchen", "Sofa lounge", "Rain shower"],
    images: [
      { src: p("pavilion/living"), alt: "A bright living room with a taupe sofa, glass table and breakfast counter with two stools", caption: "Living room and breakfast counter" },
      { src: p("pavilion/bedroom"), alt: "A bedroom with charcoal bedding and a window full of trees", caption: "Green, first thing" },
      { src: p("pavilion/balcony"), alt: "Two black bar chairs on a balcony overlooking trees and towers", caption: "Balcony for two" },
      { src: p("pavilion/view"), alt: "The view over the trees towards the Belmondo towers and distant hills", caption: "The view, on a clear day" },
      { src: p("pavilion/bedroom-2"), alt: "The bedroom with wooden floors, a bedside lamp and large window", caption: "Wooden floors, soft lamp" },
      { src: p("pavilion/bathroom"), alt: "A tiled bathroom with a black granite counter and rain shower", caption: "Rain shower and granite counter" },
    ],
    zones: plan({
      living: "A deep sofa, glass table and storage, open to the breakfast counter.",
      bedroom: "King bed, bedside lamp and a window that looks straight into the trees.",
      kitchen: "Equipped for simple cooking, with a water purifier and a breakfast counter with two stools.",
      bath: "Rain shower and a long granite counter.",
      balcony: "Two high chairs above the treetops.",
    }),
  },
  {
    slug: "the-horizon-loft",
    code: "BLM · 03",
    name: "The Horizon Loft",
    location: "lodha-belmondo",
    tagline: "High above the township, lit like an evening in.",
    description:
      "Our highest address, on the twenty-second floor. Panelled walls, a glowing cove ceiling and brass lights set the tone in the living room, open to a marble breakfast counter and full kitchen. The bedroom keeps to soft neutrals, with pendant lights either side of a king bed.",
    rate: 16900,
    weekendPremium: 1.15,
    sqft: 780,
    maxGuests: 3,
    bed: "King bed",
    floor: "Twenty-second floor",
    tags: ["22nd floor", "Cove-lit lounge", "Sleeps 3"],
    amenities: ["Smart TV & soundbar", "Full kitchen", "Washing machine", "Microwave", "Air conditioning", "Rain shower"],
    images: [
      { src: p("horizon/living"), alt: "A warmly lit living room with a brown sofa, panelled wall and the bedroom beyond", caption: "The living room after dark" },
      { src: p("horizon/bedroom"), alt: "A king bed with towel swans, pendant lights and a backlit mirror", caption: "Turned down for the evening" },
      { src: p("horizon/lounge"), alt: "The living room looking towards the marble breakfast counter and kitchen", caption: "Open to the kitchen" },
      { src: p("horizon/bathroom"), alt: "A bathroom with a sculptural backlit mirror, black counter and rain shower", caption: "Sculptural mirror, rain shower" },
      { src: p("horizon/kitchen"), alt: "A kitchen with marble counters, gas hob, fridge and microwave", caption: "Marble counter, full kitchen" },
      { src: p("horizon/bedroom-2"), alt: "The bed with a dark channelled headboard and the wardrobe behind", caption: "Wardrobe and en-suite beyond" },
      { src: p("horizon/kitchen-2"), alt: "The kitchen seen along its length with deep drawers", caption: "Room to cook" },
    ],
    zones: plan({
      living: "Sofa and armchair, smart TV with soundbar, panelled wall and cove lighting.",
      bedroom: "King bed, pendant lights, backlit mirror and a full-height wardrobe.",
      kitchen: "Gas hob and chimney, fridge, microwave, water purifier and a marble breakfast counter. Washing machine in the hallway.",
      bath: "Rain shower, black stone counter and a sculptural backlit mirror.",
    }),
  },
  {
    slug: "nova-apex-01",
    code: "APEX · 01",
    name: "The Atelier",
    location: "vishal-nagar",
    tagline: "Olive velvet, botanical prints and room to settle in.",
    description:
      "A charcoal feature wall, pale marble-look floors and an olive sofa made for slow evenings. Crisp white bedding and a full kitchen make it easy for a week, and natural for a month.",
    rate: 7400,
    weekendPremium: 1,
    sqft: 460,
    maxGuests: 2,
    bed: "King bed",
    floor: "First floor",
    tags: ["Olive lounge", "300 Mbps fibre", "Monthly stays"],
    amenities: ["300 Mbps fibre", "Smart TV", "Full kitchen", "Air conditioning", "Smart lock", "Weekly housekeeping"],
    images: [
      { src: p("atelier/living"), alt: "A lamplit living room with an olive sofa facing a charcoal feature wall and TV", caption: "Lamplight on charcoal" },
      { src: p("atelier/bedroom"), alt: "A white-dressed bed with a deep green headboard and towel swans", caption: "Fresh white linen" },
      { src: p("atelier/lounge"), alt: "The olive sofa beneath three botanical prints", caption: "Olive velvet and botanicals" },
      { src: p("atelier/bedroom-2"), alt: "A bed with patterned wallpaper, full-length curtains and two windows", caption: "Light from two sides" },
      { src: p("atelier/sofa"), alt: "An olive sofa and round marble-topped table by the window", caption: "The reading end" },
      { src: p("atelier/kitchen"), alt: "A kitchen with a granite counter and timber-look wall", caption: "The kitchen" },
      { src: p("atelier/tv-wall"), alt: "View over the sofa to the TV, floor lamp and plants", caption: "Settle in" },
    ],
    zones: plan({
      living: "Olive sofa, round marble-topped table, smart TV and a floor lamp against the charcoal wall.",
      bedroom: "White bedding, full-length curtains, wardrobe and air conditioning.",
      kitchen: VN_KITCHEN,
      bath: VN_BATH,
    }),
  },
  {
    slug: "nova-apex-02",
    code: "APEX · 02",
    name: "The Meridian",
    location: "vishal-nagar",
    tagline: "Two deep sofas, one long evening.",
    description:
      "A living room made for company: a deep blue sofa, a second lounger beside it, and a dark textured wall that glows once the lamp is on. Plenty of floor, plenty of seating, nothing fussy.",
    rate: 7900,
    weekendPremium: 1,
    sqft: 490,
    maxGuests: 2,
    bed: "King bed",
    floor: "First floor",
    tags: ["Two sofas", "Smart TV", "300 Mbps fibre"],
    amenities: ["300 Mbps fibre", "Two sofas", "Smart TV", "Kitchen", "Smart lock", "Weekly housekeeping"],
    images: [
      { src: p("meridian/living"), alt: "A living room with a blue sofa, a brown lounger and a dark textured TV wall", caption: "Two sofas and a dark feature wall" },
      { src: p("meridian/lounge"), alt: "A brown lounger and a blue sofa around a gold and marble table", caption: "Room for company" },
    ],
    zones: plan({
      living: "A deep blue sofa and a second lounger around a marble-topped table, with a smart TV on the feature wall.",
      bedroom: "King bed with fresh white linen.",
      kitchen: "Everything for everyday cooking.",
      bath: VN_BATH,
    }),
  },
  {
    slug: "nova-apex-03",
    code: "APEX · 03",
    name: "The Graphite",
    location: "vishal-nagar",
    tagline: "Midnight blue against graphite.",
    description:
      "A graphite wall, a midnight-blue sofa edged in gold, and lamplight on pale marble-look floors. The bedroom is calm and pared back, with fresh white linen and full-length curtains for late mornings.",
    rate: 6900,
    weekendPremium: 1,
    sqft: 420,
    maxGuests: 2,
    bed: "Queen bed",
    floor: "Second floor",
    tags: ["Midnight-blue lounge", "300 Mbps fibre", "Best value"],
    amenities: ["300 Mbps fibre", "Smart TV", "Air conditioning", "Kitchen", "Smart lock", "Weekly housekeeping"],
    images: [
      { src: p("graphite/living"), alt: "A lamplit living room with a midnight-blue sofa, abstract art and a graphite TV wall", caption: "Midnight blue, edged in gold" },
      { src: p("graphite/bedroom"), alt: "A white-dressed bed with a green headboard and full-length curtains", caption: "Pared back for rest" },
      { src: p("graphite/bedroom-2"), alt: "A bed with folded towel hearts and patterned wallpaper", caption: "Morning light" },
    ],
    zones: plan({
      living: "Midnight-blue sofa, marble-topped table, plants and a smart TV on the graphite wall.",
      bedroom: "White bedding, full-length curtains, wardrobe and air conditioning.",
      kitchen: "Everything for everyday cooking.",
      bath: VN_BATH,
    }),
  },
  {
    slug: "nova-apex-04",
    code: "APEX · 04",
    name: "The Linden",
    location: "vishal-nagar",
    tagline: "Emerald velvet and warm lamplight.",
    description:
      "An emerald velvet sofa, a slatted feature wall and botanical prints make this one of our warmest rooms after dark. There is a deep green headboard in the bedroom, and a kitchen with a table for two.",
    rate: 8600,
    weekendPremium: 1,
    sqft: 510,
    maxGuests: 2,
    bed: "King bed",
    floor: "Third floor",
    tags: ["Emerald velvet", "Table for two", "300 Mbps fibre"],
    amenities: ["300 Mbps fibre", "Smart TV", "Full kitchen", "Dining table for two", "Smart lock", "Twice-weekly housekeeping"],
    images: [
      { src: p("linden/living"), alt: "A living room with an emerald velvet sofa, palm and lamplit prints", caption: "Emerald velvet, after dark" },
      { src: p("linden/bedroom"), alt: "A bed with a deep green headboard, patterned wallpaper and towel swans", caption: "A warm welcome" },
      { src: p("linden/tv-wall"), alt: "View over the sofa to a slatted TV wall with plants and a tripod lamp", caption: "The slatted wall" },
      { src: p("linden/kitchen"), alt: "A kitchen with a granite counter and timber-look wall", caption: "The kitchen" },
      { src: p("linden/dining"), alt: "A small wooden dining table for two beside a floral fridge", caption: "Table for two" },
    ],
    zones: plan({
      living: "Emerald velvet sofa, round marble-topped table, smart TV and a tripod lamp.",
      bedroom: "King bed with a deep green headboard and fresh white linen.",
      kitchen: `${VN_KITCHEN} A dining table for two, and a fridge.`,
      bath: VN_BATH,
    }),
  },
  {
    slug: "nova-apex-05",
    code: "APEX · 05",
    name: "The Ardent",
    location: "vishal-nagar",
    tagline: "Indigo velvet and an easy rhythm for longer stays.",
    description:
      "A long indigo sofa, a textured feature wall and pampas prints, with a tripod lamp that does most of the work after dark. A comfortable base for project weeks and longer stays.",
    rate: 9200,
    weekendPremium: 1,
    sqft: 540,
    maxGuests: 2,
    bed: "King bed",
    floor: "Second floor",
    tags: ["Indigo lounge", "300 Mbps fibre", "Monthly stays"],
    amenities: ["300 Mbps fibre", "Smart TV", "Full-length sofa", "Kitchen", "Smart lock", "Twice-weekly housekeeping"],
    images: [
      { src: p("ardent/living"), alt: "A living room with an indigo velvet sofa, oval table and lamplit prints", caption: "Indigo, gold and lamplight" },
      { src: p("ardent/tv-wall"), alt: "View over the sofa to a textured feature wall, TV and plants", caption: "The feature wall" },
    ],
    zones: plan({
      living: "A long indigo sofa, oval table, smart TV and a tripod lamp.",
      bedroom: "King bed with fresh white linen.",
      kitchen: "Everything for everyday cooking.",
      bath: VN_BATH,
    }),
  },
  {
    slug: "nova-apex-06",
    code: "APEX · 06",
    name: "The Penthouse Studio",
    location: "vishal-nagar",
    tagline: "Our Vishal Nagar flagship, with a balcony of its own.",
    description:
      "A pinstriped wall, a deep charcoal sofa and mountain prints in the living room; a bedroom papered in washed blue; and a private balcony with two chairs, looking out over the neighbourhood.",
    rate: 11500,
    weekendPremium: 1,
    sqft: 680,
    maxGuests: 3,
    bed: "King bed + sofa bed",
    view: "Neighbourhood rooftops",
    floor: "Third floor",
    tags: ["Private balcony", "Sleeps 3", "Flagship"],
    amenities: ["Private balcony", "300 Mbps fibre", "Smart TV", "Full kitchen", "Air conditioning", "Daily housekeeping"],
    images: [
      { src: p("penthouse/living"), alt: "View over a charcoal sofa to a pinstriped TV wall, lamp and mountain prints", caption: "Pinstripes and lamplight" },
      { src: p("penthouse/bedroom"), alt: "A bed with towel hearts beneath washed-blue wallpaper", caption: "Washed blue, white linen" },
      { src: p("penthouse/lounge"), alt: "The charcoal sofa and marble-topped table beneath three mountain prints", caption: "The lounge by day" },
      { src: p("penthouse/balcony"), alt: "A balcony with a timber ceiling and two chairs under a blue sky", caption: "A balcony of your own" },
      { src: p("penthouse/bedroom-2"), alt: "The bedroom with full-length curtains and a small dressing table", caption: "Dressing table by the window" },
      { src: p("penthouse/kitchen"), alt: "A kitchen with a granite counter and timber-look wall", caption: "The kitchen" },
      { src: p("penthouse/balcony-2"), alt: "Looking out through the balcony doors to the chairs and rooftops", caption: "Doors open" },
      { src: p("penthouse/shower"), alt: "A tiled shower room with a square rain shower and backlit mirror", caption: "Rain shower" },
      { src: p("penthouse/washroom"), alt: "A clean, tiled washroom", caption: "Separate washroom" },
    ],
    zones: plan({
      living: "Deep charcoal sofa, marble-topped table and a smart TV on the pinstriped wall.",
      bedroom: "King bed, full-length curtains, dressing table and air conditioning.",
      kitchen: VN_KITCHEN,
      bath: "Rain shower with a backlit mirror, and a separate washroom.",
      balcony: "Two chairs beneath a timber ceiling, open to the neighbourhood.",
    }),
  },
];

export function getStudio(slug: string) {
  return STUDIOS.find((s) => s.slug === slug);
}

export function studiosByLocation(location: LocationId) {
  return STUDIOS.filter((s) => s.location === location);
}

export const HERO_IMAGE = {
  src: p("belmondo/clubhouse"),
  alt: "The clubhouse at Lodha Belmondo glowing at dusk, with garden seating beside the lawn",
};

/** Photographs used in the homepage storytelling sections. */
export const SCENES = {
  linens: p("fairway/bedroom"),
  arrive: p("horizon/living"),
  work: p("fairway/desk"),
  interiors: p("graphite/living"),
  housekeeping: p("horizon/bedroom"),
  balcony: p("pavilion/balcony"),
  desk: p("fairway/desk-tall"),
  snooker: p("belmondo/billiards"),
  water: p("belmondo/jetty-dusk"),
  golf: p("belmondo/golf"),
  pool: p("belmondo/pool"),
  night: p("fairway/balcony-dusk"),
};
