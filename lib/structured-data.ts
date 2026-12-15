import { absolutePhoto } from "./photos";
import { fromRate, rateCard, type Pricing } from "./pricing";
import { SITE } from "./site";
import { LOCATIONS, STUDIOS, type Studio } from "./studios";

const priceRange = (pricing: Pricing) => {
  const low = Math.min(...STUDIOS.map((s) => fromRate(pricing, s.slug)));
  const high = Math.max(...STUDIOS.map((s) => Math.max(rateCard(pricing, s.slug).rate, rateCard(pricing, s.slug).weekendRate)));
  return `₹${low.toLocaleString("en-IN")}–₹${high.toLocaleString("en-IN")} per night`;
};

// Ratings in structured data come only from real, published, verified reviews.
const aggregate = (r: { average: number; count: number }) => ({
  "@type": "AggregateRating",
  ratingValue: Math.round(r.average * 10) / 10,
  reviewCount: r.count,
  bestRating: 5,
  worstRating: 1,
});
const withRating = <T extends Record<string, unknown>>(node: T, r: { average: number; count: number } | null) => (r ? { ...node, aggregateRating: aggregate(r) } : node);

function lodging(id: keyof typeof LOCATIONS, pricing: Pricing) {
  const loc = LOCATIONS[id];
  return {
    "@type": "LodgingBusiness",
    "@id": `${SITE.url}/#${id}`,
    name: `Urban Nova Stays · ${loc.name}`,
    description: loc.description,
    url: SITE.url,
    image: absolutePhoto(loc.cover),
    priceRange: priceRange(pricing),
    // Only publish a phone number to search engines once a real one is configured.
    ...(SITE.whatsappReady ? { telephone: `+${SITE.conciergeWhatsApp}` } : {}),
    email: SITE.conciergeEmail,
    checkinTime: "14:00",
    checkoutTime: "11:00",
    address: { "@type": "PostalAddress", streetAddress: loc.address, addressLocality: "Pune", addressRegion: "Maharashtra", addressCountry: "IN" },
    geo: { "@type": "GeoCoordinates", latitude: loc.coords.lat, longitude: loc.coords.lng },
    amenityFeature: ["High-speed Wi-Fi", "Digital check-in", "Housekeeping", "Kitchenette"].map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
  };
}

export function homeStructuredData(pricing: Pricing, rating: { average: number; count: number } | null = null) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE.url}/#org`, name: SITE.name, legalName: SITE.legalName, url: SITE.url, logo: `${SITE.url}/apple-icon.png`, email: SITE.conciergeEmail },
      { "@type": "WebSite", "@id": `${SITE.url}/#website`, name: SITE.name, url: SITE.url, publisher: { "@id": `${SITE.url}/#org` } },
      withRating(lodging("lodha-belmondo", pricing), rating),
      withRating(lodging("vishal-nagar", pricing), rating),
    ],
  };
}

export function studioStructuredData(studio: Studio, pricing: Pricing, rating: { average: number; count: number } | null = null) {
  const price = fromRate(pricing, studio.slug);
  return {
    "@context": "https://schema.org",
    "@type": "HotelRoom",
    name: studio.name,
    description: studio.description,
    url: `${SITE.url}/studios/${studio.slug}`,
    image: studio.images.map((i) => absolutePhoto(i.src)),
    floorSize: { "@type": "QuantitativeValue", value: studio.sqft, unitCode: "FTK" },
    occupancy: { "@type": "QuantitativeValue", maxValue: studio.maxGuests },
    bed: studio.bed,
    amenityFeature: studio.amenities.map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
    containedInPlace: { "@id": `${SITE.url}/#${studio.location}` },
    ...(rating ? { aggregateRating: aggregate(rating) } : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price,
      priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency: "INR", unitText: "night", valueAddedTaxIncluded: false },
      availability: "https://schema.org/InStock",
      url: `${SITE.url}/book/${studio.slug}`,
    },
  };
}
