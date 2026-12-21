- Keep the nine principal public pages on the shared PublicHeader, with one ordered link list and a compact menu below wide desktop; this prevents public navigation drift without changing signed-in workspace navigation.
- Use PublicPageHero for the nine public menu destinations; one shared About-based type scale and spacing keeps their page introductions aligned.
- Keep the public artist feature overview shared between Home, About and Why GARF so descriptions of available artist tools stay consistent.
- Keep public governance downloads in a single approved-document list on About, with a shared footer anchor link; this prevents internal files or inconsistent governance destinations appearing publicly.
- Populate the name-only artist website directory through a public RPC returning only enabled site names and slugs; this preserves private website settings and keeps artist publication decisions authoritative.

- Unclaimed works live in `orphan_artworks` (bulk DB), never in `artworks`: works move to an artist catalogue only via the artist claim flow (OrphanClaimsCard), preserving the artist-consent principle.
- The active workspace role in localStorage is tied to the signed-in user id (activeRoleUser) and reset when a different account signs in; prevents one account role leaking into another on a shared browser.
- Default individual-artist outreach uses the shared artist draft builder rather than the institutional AI prompt; this prevents regeneration from replacing artist offers with partnership requests.
- Keep sketchbooks separate from artworks in a private owner- and artist-role-scoped archive; preserve original page photos alongside the generated PDF, use pdf-lib for generation and PDF.js for reading, and include both in Files and quota accounting.
- Guard sketchbook publication and public-download preferences with an owner-only database trigger, and pass the preference explicitly to public readers; public reading is not DRM and must remain independent of the download button.
- Store archival documents separately with immutable database-assigned references and private storage; only the artist may publish, public rows and files require explicit visibility, and the shared viewer serves the editor and public archive.
- Foundation archive usage is returned by a foundation-gated aggregate RPC scoped to each owner and artist role; show optional archive counts separately from onboarding progress without exposing private contents.
- Artist artwork exports fetch paginated records scoped to the authenticated owner and artist role, and prepare CSV/Excel before a separate download click to preserve mobile user activation.
- Exhibition plans live in exhibition_plans (one per exhibition, owner/registrar RLS) with JSON tasks/budget; documentation readiness is computed live from linked artworks so it never goes stale.
- Exhibition catalogue PDFs are generated on demand from saved exhibition links and owner/artist-scoped artworks; use embedded Unicode fonts, PDF.js preview, and a separately activated blob download to preserve mobile compatibility without publishing private records.
- Bulk artwork deletion uses bounded owner- and role-scoped requests with returned IDs and partial-progress handling; this avoids gateway URL limits and false success after incomplete deletion.
- All ID verification buttons use a shared synchronous window launch before session creation, with same-tab fallback and service-error reporting; this avoids popup blocking without changing approval rules.
- Exhibition artwork picking uses the editor's active artist owner and a shared series/search filter; this keeps registrar selection in the client's catalogue and preserves selections across filters.
- Profile ambassador invitations use a shared eligibility utility and authenticated owner-scoped reads; eligibility displays an invitation only, never a public designation or automatic enrolment.
- Keep video links in the shared time-based artwork documentation editor and distinguish photo uploads from video links; this keeps add/edit forms consistent without implying video-file storage.
- Use Helmet for public route-specific head tags and artist names, with static sitewide fallbacks and no static canonical; this avoids attributing every page to the homepage.
- Generate the sitemap before dev/build from the public route list and anonymous directory reads, including enabled artist-site sections only and no invented lastmod; this keeps discovery aligned with publication without exposing private workspaces.
- Resolve ambassador website links from the public website directory using unique exact-name matches only; this avoids exposing private settings or guessing a person's website.
- Keep collector ordering and label priority in the shared collector display utility, with browser preferences keyed by owner; artist-first ordering must remain consistent across collection views and previous/next navigation without changing artist catalogue order.

- Lazy-load every route page in src/App.tsx except Index, inside one Suspense; keeps the first load small for LCP.
- Public translation runs in place through the on-demand Google Translate widget in src/lib/siteTranslation.ts (cookie-driven, `?lang=xx` links, full page loads while active); the translate.goog proxy cannot load the app's module scripts and renders blank.

- Preserve immutable artwork record numbers; artist-approved identity requests alone set the shared GAWID, and all collector number outputs prefer it. This keeps identity consistent without merging private records.
- New AI calls in backend functions use the Lovable AI Gateway SDK pinned to one version with generated types in supabase/functions/_shared/ai-gateway; existing direct gateway calls stay until they are next changed, to avoid untested rewrites.


- Complete collector photo reuse through the authenticated copy service and service-only transactional RPC; preserve explicit collector consent, artist choice, independent files and uncertain-response reconciliation so failed transfers cannot corrupt approved identities.
- University research access reads artist data only through access-checked database functions returning a fixed safe column list, never through new read policies on artist tables; this keeps prices, locations and private notes out of reach and lets the artist's approval be the single gate.
- Museums and art academies share the institution tables and research-access functions, distinguished by an institution kind; kind-specific features (such as student links) check the kind in the database as well as the screen, so one approval and consent path serves both.
- Derive the payment environment from the client token prefix and treat a missing token as "not configured", never as live; this stops a published site without live payments from sending donors into a broken live checkout.
- Payment notices read the current subscription from the payment account instead of trusting the notice, and stopping or keeping a plan or gift is done in the app's own payment function; notices arrive out of order and the provider's page cannot apply the foundation's rules.
