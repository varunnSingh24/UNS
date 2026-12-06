import { Amenities } from "@/components/home/Amenities";
import { Collection } from "@/components/home/Collection";
import { DualLocation } from "@/components/home/DualLocation";
import { Hero } from "@/components/home/Hero";
import { Intro } from "@/components/home/Intro";
import { Manifesto } from "@/components/home/Manifesto";
import { Marquee } from "@/components/home/Marquee";
import { SignatureShowcase } from "@/components/home/SignatureShowcase";
import { Trust } from "@/components/home/Trust";
import { JsonLd } from "@/components/layout/JsonLd";
import { homeStructuredData } from "@/lib/structured-data";

export default function Home() {
  return (
    <>
      <JsonLd data={homeStructuredData()} />
      <Intro />
      <Hero />
      <Manifesto />
      <DualLocation />
      <Collection />
      <SignatureShowcase />
      <Amenities />
      <Marquee />
      <Trust />
    </>
  );
}
