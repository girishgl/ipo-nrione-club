import { IpoTable } from "@/components/ipo-table";
import { RouteHero } from "@/components/route-hero";
import { Badge, Surface } from "@/components/ui";
import { getIpos, getMarketStats } from "@/lib/data";

export default async function IpoBoardPage() {
  const [ipos, stats] = await Promise.all([getIpos(), getMarketStats()]);
  const segments = new Set(ipos.map((ipo) => ipo.segment));

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-8 sm:px-8 sm:py-10">
      <RouteHero
        eyebrow="IPO Board"
        title="Upcoming and open IPOs"
        body="Status, dates, price band, issue size, and GMP in one place."
        metrics={[
          { label: "All IPOs", value: ipos.length, hint: "Current rows in the board." },
          { label: "Opening soon", value: stats.openingSoon, hint: "Not yet open.", tone: "accent" },
          { label: "Open now", value: stats.live, hint: "Applications currently active.", tone: "positive" },
          { label: "Segments", value: segments.size, hint: "Mainboard and SME." },
        ]}
      />

      <Surface className="p-5 sm:p-6">
        <div className="flex flex-wrap gap-2">
            {[`Open ${stats.live}`, `Upcoming ${stats.openingSoon}`, `With GMP ${stats.withGmp}`].map((item) => (
              <Badge key={item} tone="neutral">
                {item}
              </Badge>
            ))}
        </div>
      </Surface>

      <IpoTable ipos={ipos} />
    </main>
  );
}
