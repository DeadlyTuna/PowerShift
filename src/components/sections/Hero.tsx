import { getImageProps } from "next/image";
import { SessionDate } from "@/components/countdown/SessionDate";
import { Eyebrow } from "@/components/shared/Eyebrow";
import { Frame, Grid } from "@/components/shared/Frame";
import { ReserveLink } from "@/components/shared/ReserveLink";
import { Stock } from "@/components/shared/Stock";
import { Separator } from "@/components/ui/separator";
import { hero } from "@/lib/content";
import { HeroItem, HeroPhoto, HeroQuote } from "./HeroMotion";

const HERO_CROP = { src: "/manisha-hero-crop.webp", width: 870, height: 580 };

function HeroPicture() {
  const shared = {
    alt: hero.image.alt,
    fetchPriority: "high",
    loading: "eager",
  } as const;
  const { props: crop } = getImageProps({
    ...shared,
    ...HERO_CROP,
    sizes: "100vw",
  });
  const { props: full } = getImageProps({
    ...shared,
    src: hero.image.src,
    width: hero.image.width,
    height: hero.image.height,
    sizes: "62vw",
  });

  return (
    <picture>
      <source
        media="(max-width: 1023px)"
        srcSet={crop.srcSet}
        sizes={crop.sizes}
        width={crop.width}
        height={crop.height}
      />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt is in the spread */}
      <img
        {...full}
        className="absolute inset-0 block h-full w-full -scale-x-100 object-cover object-[50%_10%] lg:object-[50%_20%]"
      />
    </picture>
  );
}

function Byline() {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="t-note flex size-10 flex-none items-center justify-center rounded-full bg-gold-line font-semibold text-t-ink"
      >
        {hero.hostMonogram}
      </span>
      <p className="t-note">
        <span className="block font-semibold">
          {hero.hostPrefix} {hero.hostName}
        </span>
        <span className="block text-fg-soft">{hero.hostRole}</span>
      </p>
    </div>
  );
}

/**
 * The first screen. On desktop the words and the photo sit side by side and fill the window below the
 * masthead; on phones and tablets the photo comes first and the words follow.
 */
export function Hero() {
  return (
    <Stock stock="paper" className="pb-[var(--section)] lg:pb-0">
      <noscript>
        <style>{"[data-hero-motion]{opacity:1!important;transform:none!important}"}</style>
      </noscript>
      <Frame>
        <Grid className="gap-0 lg:h-[calc(100svh-65px)] lg:min-h-[560px] lg:grid-rows-[minmax(0,1fr)] lg:gap-x-[var(--gap)]">
          <figure className="relative h-[clamp(220px,42svh,520px)] bg-[#F1DBC2] max-lg:mx-[calc(var(--gx)*-1)] sm:h-[clamp(280px,48svh,620px)] lg:col-[6/-1] lg:row-start-1 lg:mr-[calc(var(--edge)*-1)] lg:h-full">
            <HeroPhoto>
              <HeroPicture />
            </HeroPhoto>
            <HeroQuote className="absolute bottom-8 left-6 z-[1] hidden w-[clamp(250px,22vw,360px)] lg:block">
              <blockquote className="quote-card">
                <span aria-hidden="true" className="quote-card-mark">
                  “
                </span>
                <p>{hero.quote}</p>
              </blockquote>
            </HeroQuote>
          </figure>

          <div className="flex min-h-0 flex-col pt-4 lg:col-[1/span_5] lg:row-start-1 lg:justify-center lg:py-[clamp(12px,2svh,32px)]">
            <HeroItem step={0}>
              <Eyebrow dash className="max-lg:[&>.eyebrow-dash]:hidden">
                {hero.eyebrow}
              </Eyebrow>
            </HeroItem>

            <h1 className="t-h1 mt-3 lg:mt-[clamp(8px,1.6svh,16px)] lg:text-[length:clamp(2rem,min(3.9vw,6.2svh),4.75rem)]">
              <HeroItem step={1}>{hero.title}</HeroItem>{" "}
              <HeroItem step={2}>
                <em>{hero.titleAccent}</em>
              </HeroItem>
            </h1>

            <HeroItem step={3} className="max-lg:order-last max-lg:mt-8">
              <p className="t-body lg:mt-[clamp(8px,1.8svh,24px)] lg:text-[length:clamp(1rem,2.1svh,1.3125rem)] lg:leading-[1.45]">
                {hero.lead}
              </p>
            </HeroItem>

            <HeroItem step={4} className="mt-5 lg:mt-[clamp(12px,2.2svh,24px)]">
              <ReserveLink label={hero.cta} size="lg" inline full className="lg:w-auto" />
              <div className="mt-3">
                <p className="t-note font-semibold">{hero.format}</p>
                <p className="t-note text-fg-soft">
                  <SessionDate withPrice />
                </p>
              </div>
            </HeroItem>

            <HeroItem step={5} className="mt-4 lg:[@media(max-height:760px)]:hidden">
              <Separator />
              <div className="mt-4">
                <Byline />
              </div>
            </HeroItem>
          </div>
        </Grid>
      </Frame>
    </Stock>
  );
}
