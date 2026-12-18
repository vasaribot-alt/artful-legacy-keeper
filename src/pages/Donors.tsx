import PublicHeader from "@/components/PublicHeader";
import PublicPageHero from "@/components/PublicPageHero";
import { MONETARY_TIER_ORDER, SUPPORTER_TIER_ORDER, SUPPORTER_TIERS } from "@/lib/supporterTiers";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { ambassadorWebsiteLinks } from "@/lib/ambassadorWebsiteLinks";
import type { ArtistWebsiteEntry } from "@/lib/artistWebsiteDirectory";

interface Donor {
  id: string;
  full_name: string;
  tier: string;
  message: string | null;
  descriptor?: string | null;
  avatar_url?: string | null;
}

const tierLabels = SUPPORTER_TIERS;
const tierOrder = SUPPORTER_TIER_ORDER;

const Donors = () => {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [websites, setWebsites] = useState<ArtistWebsiteEntry[]>([]);

  useEffect(() => {
    const fetchDonors = async () => {
      const [{ data }, websiteResult] = await Promise.all([
        supabase.rpc("get_public_donors"),
        supabase.rpc("list_public_artist_websites"),
      ]);

      if (data) setDonors(data);
      if (websiteResult.data) setWebsites(websiteResult.data);
      setLoading(false);
    };
    fetchDonors();
  }, []);

  const findWebsite = ambassadorWebsiteLinks(websites);

  const groupedByTier = tierOrder
    .map((tier) => ({
      tier,
      ...tierLabels[tier],
      donors: donors.filter((d) => d.tier === tier),
    }))
    .filter((g) => g.donors.length > 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <PublicHeader />

      <PublicPageHero eyebrow="Our Supporters" title="The people preserving art for generations" borderBottom description="Our donors make it possible to build a permanent, artist-controlled archive that will outlast any single institution. Their generosity ensures that every artist's legacy is documented, authenticated, and preserved, not for years, but for centuries." />

      {/* Why support us */}
      <section className="py-16 px-6 border-b border-border bg-muted/30">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl mb-8 text-center">Why your support matters</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Preserve art history",
                text: "Every contribution helps build infrastructure that protects and documents artistic legacies for 100+ years.",
              },
              {
                title: "Empower artists",
                text: "Funding ensures artists have direct control over the definitive record of their life's work, alongside the galleries and institutions that support their careers.",
              },
              {
                title: "Build something permanent",
                text: "As the art world changes over time, this archive is designed to endure independently, across generations, platforms, and institutions.",
              },
            ].map((item) => (
              <div key={item.title}>
                <h3 className="text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supporter tiers */}
      <section className="py-16 px-6 border-b border-border">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl mb-3 text-center">Supporter tiers</h2>
          <p className="text-sm text-muted-foreground text-center max-w-2xl mx-auto mb-10">
            Larger collections are welcome to choose a recognition tier instead of counting every work.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {MONETARY_TIER_ORDER.map((tier) => (
              <div key={tier} className="border border-border rounded-lg p-6">
                <h3 className="text-lg mb-1">{tierLabels[tier].label}</h3>
                <p className="text-lg mb-3">{tierLabels[tier].amount}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {tierLabels[tier].description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Donor directory */}
      <main className="max-w-5xl mx-auto px-6 py-16">
        {loading ? (
          <div className="text-muted-foreground text-center py-12">Loading...</div>
        ) : donors.length === 0 ? (
          <p className="text-muted-foreground text-center py-12">
            Our supporter program is launching soon.
          </p>
        ) : (
          <div className="space-y-16">
            {groupedByTier.map((group) => (
              <section key={group.tier}>
                <h2 className="text-2xl mb-1">
                  {group.label}
                  {group.amount && (
                    <span className="ml-3 text-base font-normal text-muted-foreground">{group.amount}</span>
                  )}
                </h2>
                <p className="text-sm text-muted-foreground mb-8">{group.description}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                  {group.donors.map((donor) => {
                    const website = group.tier === "ambassador" ? findWebsite(donor.full_name) : null;
                    return (
                    <div key={donor.id} className="text-center">
                      <div className="h-16 w-16 mx-auto mb-3 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
                        {donor.avatar_url ? (
                          <img
                            src={donor.avatar_url}
                            alt={donor.full_name}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <span className="text-lg font-medium text-secondary-foreground">
                            {donor.full_name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)}
                          </span>
                        )}
                      </div>
                      <p className="font-medium text-sm">
                        {website ? (website.external ? (
                          <a href={website.href} target="_blank" rel="noopener noreferrer" aria-label={`${donor.full_name} — public website`} className="underline underline-offset-4 decoration-border hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{donor.full_name}</a>
                        ) : (
                          <Link to={website.href} aria-label={`${donor.full_name} — public website`} className="underline underline-offset-4 decoration-border hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{donor.full_name}</Link>
                        )) : donor.full_name}
                      </p>
                      {donor.descriptor && (
                        <p className="text-xs text-muted-foreground mt-0.5">{donor.descriptor}</p>
                      )}
                      {donor.message && (
                        <p className="text-xs text-muted-foreground mt-1 italic">"{donor.message}"</p>
                      )}
                    </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      {/* CTA */}
      <section className="py-16 px-6 border-t border-border text-center">
        <h2 className="text-2xl mb-3">Become a Supporter</h2>
        <p className="text-muted-foreground text-sm mb-6 max-w-lg mx-auto">
          Interested in supporting the preservation of art history?
          Donate to the foundation and join the community of people helping to safeguard artistic legacies for the next hundred years.
        </p>
        <Button asChild size="lg">
          <Link to="/donate">Support the foundation</Link>
        </Button>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-border">
        <div className="max-w-5xl mx-auto flex items-center justify-between text-sm text-muted-foreground">
          <span>© 2026 <span className="notranslate" translate="no">Global Artist Registry Foundation</span></span>
          <div className="flex items-center gap-6">
            <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Donors;
