import { Amenities } from "@/components/home/Amenities";
import { Collection } from "@/components/home/Collection";
import { DualLocation } from "@/components/home/DualLocation";
import { Hero } from "@/components/home/Hero";
import { Intro } from "@/components/home/Intro";
import { Manifesto } from "@/components/home/Manifesto";
import { SignatureShowcase } from "@/components/home/SignatureShowcase";
import { Trust } from "@/components/home/Trust";

export default function Home() {
  return (
    <>
      <Intro />
      <Hero />
      <Manifesto />
      <DualLocation />
      <Collection />
      <SignatureShowcase />
      <Amenities />
      <Trust />
    </>
  );
}
