import { site } from "@/config/site";
import type { Lang } from "@/lib/i18n";
import { faqJsonLd } from "@/lib/seo";
import { PageShell } from "./layout/PageShell";
import { Courses } from "./sections/Courses/Courses";
import { Faq } from "./sections/Faq/Faq";
import { FinalCta } from "./sections/FinalCta/FinalCta";
import { Gallery } from "./sections/Gallery/Gallery";
import { Hero } from "./sections/Hero/Hero";
import { Journey } from "./sections/Journey/Journey";
import { License } from "./sections/License/License";
import { Location } from "./sections/Location/Location";
import { Offer } from "./sections/Offer/Offer";
import { Process } from "./sections/Process/Process";
import { RoadRules } from "./sections/RoadRules/RoadRules";
import { Roadmap } from "./sections/Roadmap/Roadmap";
import { Safety } from "./sections/Safety/Safety";
import { Testimonials } from "./sections/Testimonials/Testimonials";
import { Trainers } from "./sections/Trainers/Trainers";
import { Women } from "./sections/Women/Women";
import { WhyUs } from "./sections/WhyUs/WhyUs";

/** The whole home page, in reading order: hook → offer → trust → fit → how → learn more → contact. */
export function HomePage({ lang }: { lang: Lang }) {
  return (
    <PageShell lang={lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(lang)) }} />
      {/* 1. Hook */}
      <Hero lang={lang} />
      {/* 2. What we teach, then the price */}
      <Courses lang={lang} />
      <Offer lang={lang} />
      {/* 3. Why trust us */}
      <WhyUs lang={lang} />
      <Trainers lang={lang} />
      <Testimonials lang={lang} />
      {/* 4. Who it's for */}
      <Journey lang={lang} />
      <Women lang={lang} />
      {/* 5. How lessons progress, then how to start */}
      <Roadmap lang={lang} />
      <Process lang={lang} />
      {/* 6. Learn more: safety, road rules, licence */}
      <Safety lang={lang} />
      <RoadRules lang={lang} />
      {site.features.licenseGuide && <License lang={lang} />}
      <Gallery lang={lang} />
      {/* 7. Questions, where we are, last call */}
      <Faq lang={lang} />
      <Location lang={lang} />
      <FinalCta lang={lang} />
    </PageShell>
  );
}
