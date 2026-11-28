import { PageShell } from "@/components/layout/PageShell";
import { RoadRulesGuide } from "@/components/pages/RoadRules/RoadRulesGuide";
import { BADGE_TIERS, badgeMetadata } from "@/lib/quizBadge";

export const dynamicParams = false;
export const generateStaticParams = () => BADGE_TIERS.map((tier) => ({ tier }));
export async function generateMetadata({ params }: { params: Promise<{ tier: string }> }) {
  return badgeMetadata("bn", (await params).tier);
}

/** A shared quiz result → same road-rules page, with the badge as its link preview. */
export default function Page() {
  return (
    <PageShell lang="bn" altHref="/en/road-rules">
      <RoadRulesGuide lang="bn" />
    </PageShell>
  );
}
