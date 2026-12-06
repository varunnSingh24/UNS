import { SITE } from "./site";
import { LOCATIONS, STUDIOS, type Studio } from "./studios";

const priceRange = () => {
  const rates = STUDIOS.map((s) => s.rate);
  return `₹${Math.min(...rates).toLocaleString("en-IN")}–₹${Math.max(...rates).toLocaleString("en-IN")} per night`;
};

function lodging(id: keyof typeof LOCATIONS) {
  const loc = LOCATIONS[id];
  return {
    "@type": "LodgingBusiness",
    "@id": `${SITE.url}/#${id}`,
    name: `Urban Nova Stays · ${loc.name}`,
    description: loc.description,
    url: SITE.url,
    image: `${loc.cover}?w=1200&q=70`,
    priceRange: priceRange(),
    telephone: `+${SITE.conciergeWhatsApp}`,
    email: SITE.conciergeEmail,
    checkinTime: "14:00",
    checkoutTime: "11:00",
    address: { "@type": "PostalAddress", streetAddress: loc.address, addressLocality: "Pune", addressRegion: "Maharashtra", addressCountry: "IN" },
    geo: { "@type": "GeoCoordinates", latitude: loc.coords.lat, longitude: loc.coords.lng },
    amenityFeature: ["High-speed Wi-Fi", "Digital check-in", "Housekeeping", "Kitchenette"].map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
  };
}

export function homeStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE.url}/#org`, name: SITE.name, legalName: SITE.legalName, url: SITE.url, logo: `${SITE.url}/apple-icon.png`, email: SITE.conciergeEmail },
      { "@type": "WebSite", "@id": `${SITE.url}/#website`, name: SITE.name, url: SITE.url, publisher: { "@id": `${SITE.url}/#org` } },
      lodging("lodha-belmondo"),
      lodging("vishal-nagar"),
    ],
  };
}

export function studioStructuredData(studio: Studio) {
  return {
    "@context": "https://schema.org",
    "@type": "HotelRoom",
    name: studio.name,
    description: studio.description,
    url: `${SITE.url}/studios/${studio.slug}`,
    image: studio.images.map((i) => `${i.src}?w=1200&q=70`),
    floorSize: { "@type": "QuantitativeValue", value: studio.sqft, unitCode: "FTK" },
    occupancy: { "@type": "QuantitativeValue", maxValue: studio.maxGuests },
    bed: studio.bed,
    amenityFeature: studio.amenities.map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
    containedInPlace: { "@id": `${SITE.url}/#${studio.location}` },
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
