import { absolutePhoto } from "./photos";
import { SITE } from "./site";
import { LOCATIONS, STUDIOS, type Studio } from "./studios";

const priceRange = () => {
  const rates = STUDIOS.map((s) => s.rate);
  return `₹${Math.min(...rates).toLocaleString("en-IN")}–₹${Math.max(...rates).toLocaleString("en-IN")} per night`;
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

function lodging(id: keyof typeof LOCATIONS) {
  const loc = LOCATIONS[id];
  return {
    "@type": "LodgingBusiness",
    "@id": `${SITE.url}/#${id}`,
    name: `Urban Nova Stays · ${loc.name}`,
    description: loc.description,
    url: SITE.url,
    image: absolutePhoto(loc.cover),
    priceRange: priceRange(),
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

export function homeStructuredData(rating: { average: number; count: number } | null = null) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE.url}/#org`, name: SITE.name, legalName: SITE.legalName, url: SITE.url, logo: `${SITE.url}/apple-icon.png`, email: SITE.conciergeEmail },
      { "@type": "WebSite", "@id": `${SITE.url}/#website`, name: SITE.name, url: SITE.url, publisher: { "@id": `${SITE.url}/#org` } },
      withRating(lodging("lodha-belmondo"), rating),
      withRating(lodging("vishal-nagar"), rating),
    ],
  };
}

export function studioStructuredData(studio: Studio, rating: { average: number; count: number } | null = null) {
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
      price: studio.rate,
      priceSpecification: { "@type": "UnitPriceSpecification", price: studio.rate, priceCurrency: "INR", unitText: "night", valueAddedTaxIncluded: false },
      availability: "https://schema.org/InStock",
      url: `${SITE.url}/book/${studio.slug}`,
    },
  };
}
