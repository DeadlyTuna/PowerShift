import { MetaPixel } from "@/components/analytics/MetaPixel";
import { Tracker } from "@/components/analytics/Tracker";
import { About } from "@/components/sections/About";
import { Faq } from "@/components/sections/Faq";
import { FinalCta } from "@/components/sections/FinalCta";
import { Fit } from "@/components/sections/Fit";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { HiddenCost } from "@/components/sections/HiddenCost";
import { Masterclass } from "@/components/sections/Masterclass";
import { Masthead } from "@/components/sections/Masthead";
import { Outcomes } from "@/components/sections/Outcomes";
import { Pillars } from "@/components/sections/Pillars";
import { Possibility } from "@/components/sections/Possibility";
import { Recognition } from "@/components/sections/Recognition";
import { FloatingCountdown } from "@/components/sections/FloatingCountdown";
import { StickyReserve } from "@/components/sections/StickyReserve";
import { Testimonials } from "@/components/sections/Testimonials";

export default function Home() {
  return (
    <>
      <Masthead />
      <main id="top">
        <div data-section="hero">
          <Hero />
        </div>
        <div data-section="recognition">
          <Recognition />
        </div>
        <div data-section="cost">
          <HiddenCost />
        </div>
        <div data-section="possibility">
          <Possibility />
        </div>
        <div data-section="pillars">
          <Pillars />
        </div>
        <div data-section="outcomes">
          <Outcomes />
        </div>
        <div data-section="about">
          <About />
        </div>
        <div data-section="testimonials">
          <Testimonials />
        </div>
        <div data-section="fit">
          <Fit />
        </div>
        <div data-section="masterclass">
          <Masterclass />
        </div>
        <div data-section="faq">
          <Faq />
        </div>
        <div data-section="final">
          <FinalCta />
        </div>
      </main>
      <Footer />
      <FloatingCountdown />
      <StickyReserve />
      <MetaPixel />
      <Tracker path="/" />
    </>
  );
}
