## Live payments verified (2026-12-21)
- [x] Jan made a real EUR 1.00 one-off gift on the live site; recorded as completed in the live environment and the receipt email was sent to his address.
- [x] Live payment account checked: Pro, Archive and Estate storage prices, the EUR 75 annual collector gift and a monthly gift price all exist and each checkout is ready. Nothing charged.
- [ ] Not tried with real money: a monthly or annual gift reaching its renewal, a storage plan purchase, a declined card, a refund.

## Payment review and gap fixes (2026-12-21)
- [x] Jan: EUR 75 collector gift is voluntary, workspace free; "reserved" wording corrected
- [x] Stop/keep a monthly or annual gift from the site; "My gifts" page with receipts
- [x] Receipts: correct amounts and foundation details; automatic thank-you email
- [x] Recurring gifts from guests recorded; refunded one-off gifts marked; delayed payments wait
- [x] Supporter overview counts card gifts and keeps test gifts out of totals
- [x] Storage plans: waiting smaller plan shown, stop/keep on the site, page updates after payment
- [x] Removing an account stops its payments first
- [x] Old unused payment code removed
- [x] Tried storage plans and the collector gift with the "GARF Payment Test" account
- [x] Receipt signatory confirmed: Ingvar Straume is satisfied with "Ingvar Straume, Secretary and Treasurer" (2026-12-22)
- [x] Jan tried a gift with his own email: the thank-you receipt email was sent (22:02 UTC, live EUR 1.00 gift)
- [ ] After go-live: add the "refunded" notice for real payments; refunds of recurring gifts are not marked automatically
- [x] "GARF Payment Test" account removed (2026-12-22)

## Donor payments (2026-12-21)
- [x] Collector registration and annual-gift page explain that all donation proceeds support contemporary artists’ archives; registration invitation checked in the browser without creating an account.
- [x] Payment review safeguard fixed: bigger storage plans remain pending until the difference is paid; six rule tests passed and checkout service deployed. A real declined/3-D Secure upgrade still needs a signed-in artist test.
- [x] Payments enabled again in test mode; one-off donations (any amount) and monthly donations of EUR 10, 25 and 50 set up. A EUR 75 test donation was paid on the donation page and recorded.
- [x] Real donations: Jan claimed the payment account (Netherlands), completed verification, and the site is published; a real EUR 1.00 gift went through.
- [ ] Monthly donation paid through to its renewal: not exercised. The donation receipt email is confirmed sent for a real gift; the donor's own cancel page was tried only in test mode.
- [x] Collector access gift (EUR 75/year) and storage plans (Pro 6, Archive 20, Estate 60 EUR/month) added to the test payment account; the collector access payment form opens.
- [x] Storage plan payment connected with Jan's rules: stopped plan runs to the end of the paid month; bigger plan at once with the difference charged, smaller plan at the next month; files never deleted, uploads pause over the limit.
- [ ] Storage plan purchase, move up, move down and stop are not exercised as a signed-in artist with the test card; a collector access payment is not paid through either.

## Museum accounts (2026-12-21)
- [x] Museums register, are approved by GARF, add employees and ask artists for access exactly like art academies and universities; no student link for museums. 18 tests passed; registration form and museum page checked with simulated data, nothing registered.
- [ ] A real museum registration, approval and artist request is untested; needs an account that has not already registered an institution.
- [ ] Museum-specific sharing features: undecided, awaits Jan.

## Academy student links (2026-12-21)
- [x] Each approved academy has its own student registration link; students tick a box to share their name; the academy sees totals and agreed names only, never works. Students can stop sharing or leave on their Artist Profile.
- [ ] Jan to test with Test University: open the link, register a test student, check the list.
- [ ] One-day lecture offer (EUR 500 + travel) is saved but shown nowhere and sent to nobody; awaits Jan.

## Optional collector photograph reuse (2026-12-20)
- [x] Added explicit collector permission to single and bulk sends and an optional artist choice for a missing catalogue work; old requests have no copying permission.
- [x] Independent artist-owned copy, quota check and atomic new-work/image verification; confirmed failures clean up, uncertain responses retain copies. Public previews require a separate artist choice. Existing images and GAWIDs are not overwritten.
- [x] 36 targeted tests passed, rollback-only permission checks passed, build OK; collector, artist and bulk controls browser-checked with simulated sends and copying. No real works sent or verified. Full real photo-copy completion and later replacement were not exercised in an artist account. Review findings addressed: uncertain completion retains uploads; missing previews have an explicit prepare button rather than automatic publication.

## Manual verification screen (2026-12-19)
- [x] Hide the full catalogue; photograph suggestions run only on request, never preselect or verify. Manual search is separate and needs a title or series.
- [x] Eighteen tests passed and build OK. Browser checked with simulated requests: no automatic suggestions, no catalogue fetch until a search term, no preselection, clearing search hides results. No real work sent or verified; Fredrik’s signed-in account not exercised.

## Send several works to the artist (2026-12-19)
- [x] Collector list (Edit, list view): tick works, "Send to artist" groups them by artist name, leaves out verified, waiting, unnamed and unregistered-artist works, never chooses between same-name artists, name sharing off by default, no provenance in bulk.
- [x] Five tests passed, build OK. Jan's collection checked in the preview: 10 selected, 8 ready for Fredrik Værslev, 1 already verified, 1 saved as "Fredrik >Værslev" left out. Send was blocked in the check; nothing sent. Sending itself not exercised end to end.

## Temporary collector references (2026-12-19)
- [x] Show unmatched collector works as temporary COL references, never GAWIDs; retain the internal record number without renumbering artist records.
- [x] Keep the approved artist GAWID and verified icon, with a separate collection reference, across viewing/editing, Artlogic/insurance exports and protected-photo labels.
- [x] Thirty targeted tests passed, build OK, review clean. Real unmatched and approved collector viewing screens and approved edit screen checked read-only in Jan’s account. Saved artist 100539 and linked collector identity confirmed unchanged. Export formatting covered by the shared helper tests; download files and regenerated photo labels not exercised.

## Artist matching search and photo suggestions (2026-12-19)
- [x] Search the artist's catalogue by title or series; show a thumbnail and series beside each work.
- [x] Add on-demand suggestions from the collector's photograph (artist-only, own catalogue, nothing stored or verified). A run on the real pending request against Fredrik's 440 works returned GAWID-00100539 as a strong match in about 12 seconds.
- [x] Seventeen tests passed. Artist screen checked in the preview through Jan's session with the pending request and artist role simulated in the browser: live title/series search on Fredrik's catalogue worked; the live service refused Jan as a non-artist; the suggestion display used the recorded result. No request verified or declined. Not exercised in Fredrik's own signed-in account.

## Collector sends work to artist (2026-12-19)
- [x] Show a same-name registered artist notice and send saved work without a GAWID.
- [x] Let only the receiving artist select a catalogue work or add one and verify.
- [x] Share chosen provenance explicitly; collector name off by default; preserve private collection details and existing numbers.
- [x] Sixteen tests passed; same-name notice and simulated sending checked on Jan’s collector view/edit screens. Rollback-only database assertions exercised new-work registration, artist-only verification and invalid catalogue targets. No real requests or approvals made. Artist signed-in review screen was not exercised.

## Artist-approved artwork identity (2026-12-19)
- [x] Add secure collector proposals and artist approval, preserving original record numbers and private records; rollback-only database assertions passed for pending, rejection, approval and unauthorised decisions.
- [x] Add collector viewing/editing proposal controls and paginated artist review; approved numbers used in viewing, exports, photo labels and correspondence suggestions. Artist-only edition and exhibition catalogue numbers remain their original artist GAWID.
- [x] Eighteen targeted tests and build passed; real collector view/edit screens checked, simulated submission retained unsaved edits, and simulated pending state retained the original number. Existing paintings and requests unchanged. Artist account end-to-end was not exercised; server approval safeguards ran in rollback-only database tests.
- [ ] Review found an empty-database replay limitation: applied migration 0031 includes account-dependent rollback assertions. Current Cloud deployment passed, but a fresh copy without artist and collector accounts would fail that historical check. Repair waits on a supported applied-history correction path; do not hand-edit protected migration history.

## Collector artist-led display (2026-12-08)
- [x] Add collector ordering by artist, title or newest year, highlighting the artist when selected across grid/list and artwork viewing; saved per owner in this browser.
- [x] Add optional artist nationality to collector add/edit forms and displays; saved and reloaded through a temporary collector account.
- [x] Ten targeted tests passed; signed-in add/edit, grid/list ordering, preference reload and phone display checked; sample records removed. Changes await publishing.

## Artwork photo drops and year order (2026-12-02)
- [x] Add multiple-image drag-and-drop to the add-artwork and edit-artwork photo controls while retaining browsing and camera capture.
- [x] Make signed-in artwork views and previous/next navigation permanently newest-year-first (2026 before older years), with undated works last; twelve targeted tests passed and a signed-in temporary artwork accepted drops in add/edit, saved and reloaded two photos, appeared first with year 2026, then was removed with its files. Build OK; no page errors.

## Ambassador website links (2026-11-27)
- [x] Link Elin, Krešimira and Alfred on Supporters to their matching published artist websites; unmatched names remain unchanged. Ten tests passed; Elin’s fully loaded destination, desktop/phone layout and no runtime errors verified; build OK. Awaits publishing.

## Public search information (2026-11-27)
- [x] Add a generated sitemap of public pages and published artist destinations; link it from crawler rules; exclude account, billing, private and authentication pages.
- [x] Add individual public-page and artist-page search titles, descriptions and self-referencing URLs; four tests passed and anonymous Home → About → Artists → Lola’s website → Works → Home navigation verified without duplicate tags or runtime errors. No artist records changed; awaits publishing.

## Video artwork form (2026-11-27)
- [x] Add a saved video link, distinguish optional still photos, and hide the marked physical-object fields in add/edit video forms; video-file uploads remain unavailable.
- [x] Five tests passed and build OK; Jan's temporary collector video entry saved/reloaded its link, painting fields remained available, and the temporary entry was removed. Desktop and phone form screenshots checked; the existing dashboard behind the phone dialog has overflow outside this task.

## Public ambassador supporter listing (2026-11-25)
- [x] Show confirmed ambassadors publicly as supporters without implying a donation: add a non-monetary Ambassador recognition level to the Supporters page and list Elin Bergstø there.
- [x] Five supporter-tier tests passed and build OK; anonymous check of /donors showed Elin Bergstø under "Ambassadors" with no amount, the four gift tiers unchanged, no phone overflow and no page errors. Awaits publishing.

## Profile ambassador invitations (2026-11-24)
- [x] Add a launch notice to private profiles and invitations for artists at four of seven existing milestones and collectors with more than ten works (provisional threshold); preserve explicit consent and existing personal ambassador arrangements.
- [x] Two eligibility boundary tests passed and preview build OK; Jan’s signed-in 98-work collector profile shows the invitation, terms and foundation contact link, checked on desktop and phone without overflow or runtime errors. Artist threshold tested; no artist account session used. No emails sent or automatic enrolment.

## Exhibition artwork series filter (2026-11-23)
- [x] Add series filtering with All series and Other Works, combined title search and selections retained across filters.
- [x] Four tests passed and preview build OK; checked Fredrik's 440-work catalogue through Jan's authorised registrar access, narrowed to 176 Canopy works, retained trial selections across filters, checked desktop/phone, then cancelled and confirmed the original saved selection unchanged. Ready to publish.

## ID verification launch (2026-11-20)
- [x] Confirm Alfred remains unverified; no recent session/webhook logs available. Share a popup-safe launcher across all three ID buttons without changing verification status.
- [x] Three launch tests passed and build OK; Jan's signed-in Verify ID opened the live Veriff QR/SMS start screen. No ID submitted and no verification status changed; awaits publishing.
- [ ] Identify Alfred's exact failure; awaiting Jan's answer about what happens when Alfred presses Verify ID. Approval completion cannot be tested without his identity check.

## Bulk artwork deletion (2026-11-20)
- [x] Reproduce the 649-ID gateway failure using read-only requests, then implement bounded owner/role-scoped deletion with accurate partial results.
- [x] Four regression tests passed, build OK; signed-in confirmation cancelled safely, then a temporary collector artwork was deleted through the UI and its absence read back. Existing artworks unchanged; awaits publishing.

## Governance publication (2026-11-17)
- [x] Apply the approved wording to About and Foundation, add shared governance footer links, stage only Documents 01/03/04 and redirect the removed overview to About.
- [x] Verify anonymous downloads byte-for-byte against supplied originals, homepage/Foundation/direct anchors, desktop and phone screenshots with no overflow, one passing test and build OK.
- [x] Jan approved the preview, offices and ANBI status.
- [x] Published; live About page and all three PDFs returned successfully. Section 5 remains outside this task.

## Public artist website directory (2026-11-16)
- [x] Add a name-only alphabetical list linking to enabled GARF homepages on the public Artists page, without changing Legacy Artist eligibility or private archive permissions.
- [x] Verified three anonymous name links, Alfred’s homepage navigation, phone layout without overflow, one passing test and build OK; the disabled website is excluded. Website list awaits publishing; metadata and sitemap improvements remain outside this change.

## HDLU Zagreb cooperation (2026-11-11)
- [x] Add HDLU Zagreb as an independent active partner using the existing IAA-USA model and add its website link to the home-page partner list; invitation page and registration attribution link verified, mobile overflow check passed, build OK. Home-page change awaits publishing.
- [x] Prepare English Word material for Croatian translation: cooperation outline, article, artist invitation, social text and website/logo links; all four pages visually checked and document validation passed. Nothing sent; proposed publication wording awaits both parties’ review.
- [x] Place the HDLU Zagreb logo Krešimira supplied on 12 November in the home-page partner section and the partner record, and use the association’s own English name “Croatian Association of Fine Artists Zagreb” on the home page and join page; logo render, join-page wording, mobile overflow and build all checked. Home-page change awaits publishing.
- [ ] Krešimira reviews the English materials in the week of 16 November and returns the Croatian version; Jan checks the facts before anything is published.

## Registered artist website assessment (2026-11-07)
- [x] Identify all 26 registered artist accounts and artist-scoped catalogue counts; no records changed.
- [x] Prepare a preliminary 26-artist website assessment workbook with direct index samples, search-only leads and unknowns explicit; not an exhaustive site extraction or net-new count.
- [x] Summarise the existing permission-based registrar/pending-review workflow from source; no offers sent or uploads made. Full preparation/import awaits artist permission, identity/image-rights confirmation and duplicate matching.

## Artist feature overview (2026-11-05)
- [x] Update Home, About and Why GARF with a shared 13-item artist feature overview and align the artist FAQ; desktop/mobile layout and FAQ interaction verified. Downloadable documents unchanged.

## Exhibition catalogue PDF
- [x] Add exhibition catalogue editor with two layouts, selection/reordering, editable text and existing owner/artist-scoped GARF artwork captions; no prices or publication changes.
- [x] Generate and preview a PDF before a separate download; verified both layouts with seven real linked works through Jan’s authorised Fredrik registrar access. All 11/8 PDF pages visually checked, four layout tests passed; fixed mobile width and guarded long cover text. No artist records changed; catalogue drafts are session-only, not saved editions.

## Artist artwork exports
- [x] Add owner-scoped CSV and Excel artwork downloads with image filenames and isolation tests.
- [ ] Verify both downloads in an artist's signed-in account; Alfred account access was declined, and Jan's current account is a collector.

## Sketchbook reading and downloads
- [x] Fit portrait and landscape pages inside the reader; both orientations verified at large and small viewports, plus Alfred's 13-page book on desktop/mobile.
- [x] Add owner-controlled public PDF downloads, off by default; artist toggle, reload persistence, anonymous download and opt-out verified using a temporary sketchbook, then removed. Eight tests passed; no runtime errors. Existing artist settings unchanged apart from the new default-off preference.

## Artist archive usage overview
- [x] Added foundation-only Sketchbooks and Archival Documents counts in the requested positions; existing progress scoring and private content access preserved. Two tests passed; Jan's signed-in overview and both columns verified, 24 artist usage rows returned, no runtime errors, build OK.

## Archival Documents (2026-11-02)
- [x] Add PDF/image uploads, immutable GAD references, document types, historical dates and contextual notes.
- [x] Add artist-controlled publication and standalone public reading; private by default, with short-lived file links.
- [x] Include in archive navigation, public profile, Files and storage accounting. Seven tests passed; artist-session PDF/image save/reload/read/publish/unpublish verified, anonymous private-file access denied, reference edits rejected. Temporary test documents removed. Public profile tested signed in; standalone public archive tested signed out.

## Sketchbooks (2026-11-02)
- [x] Add private artist sketchbooks with existing PDF or ordered photo uploads and a PDF reader.
- [x] Include sketchbook files in archive storage accounting and Files.
- [x] Verified both upload flows, reload, reader page navigation and download through Jan's appointed registrar access; originals preserved, three tests passed, PDF pages visually checked without clipping. Fixed download behavior; temporary records removed. Artist-only uploads rejected for Jan's non-artist archive as expected.

## Artist outreach letter correction (2026-10-12)
- [x] Replaced all 52 unsent Norwegian-batch drafts with the free catalogue, website and preservation offer; database check: 52 correct, zero partnership/call requests, all remain unsent.
- [x] Default artist generation now uses the shared artist draft builder; deployed and verified Erle's letter through Regenerate and reopening after reload in Jan's signed-in CRM.

## Malmö follow-ups sent by Jan (2026-10-12)
- [x] Jan wrote and sent his own information-only Malmö follow-up to **Mick Wilson** (mick.wilson@akademinvaland.gu.se) — full text saved in `.lovable/memory/features/mick-wilson-contact.md`. Same shape as his Sonia Boyce letter: authentication background, scattered documentation, artist ownership and heirs, free registration, Why GARF Matters PDF + /about.
- [x] Jan also wrote and sent his own letter to **Sonia Boyce** (s.boyce@wimbledon.arts.ac.uk) — text saved in `.lovable/memory/features/personal-artist-invitations.md`.
- [x] 2026-10-12: Rewritten as **GARF_Ambassador_Letters_v2.docx** (Jessica page 1, Mick page 2, Sonia page 3) to Jan's framing rule: **no GARF introduction at all** — no mission pitch, no links, no "let me introduce the foundation". Each letter refers to the earlier contact and asks only whether, **when they have had a chance to look into what we are doing**, they feel it is something they would support and could see themselves as an ambassador for; no workload, no obligation, just lending their name. Caroline McCormick named as the adviser behind the idea. Three one-page letters visually checked; validation passed. Nothing sent.
- [ ] Ambassador question has NOT yet been put to Mick or Sonia by Jan's own letters (both were information-only). Decide with Jan whether the v2 asks go out now or later.
- [x] 2026-10-14: **Kathe Madrigal ACCEPTED** as GARF ambassador ("I would be honored to be an ambassador of GARF") — second confirmed ambassador after Bjarne Våga; name may be used as a named supporter. She said she will catch up on things including logging her art inventory with GARF, so help with her first upload is welcome. 2026-10-15: getting-started reply drafted as **GARF_Reply_Kathe_Getting_Started.docx** (upload steps, own-phone photos suffice, CV import, "everything stays yours", video-walkthrough offer) — **UNSENT, awaiting Jan**.
- [ ] Still no letters: Olav Stubberud (contact@olavstubberud.com), Rolf Arebø Hoff (rolf.a.hoff@gmail.com) — await Jan's explicit request.
- [ ] Sonia Boyce replied 2026-10-13 and has already mentioned GARF to Niamh Sullivan (Head of Studio & Production) and Maya Bailey (Archive & Digital Lead); she will come back from 2026-10-19 after Frieze. Jan answered himself (feedback ask on what can be improved). Do not chase before then; her ambassador answer is still open.



## Gunnar Kvaran — advisory board & Norway referrals (2026-09-29)
- [x] Meeting held 2026-09-29; very positive — he agrees GARF is very important
- [x] 2026-10-15: 3-hour meeting, VERY positive, no commitment yet.
- [x] 2026-10-16: another 3-hour meeting; Gunnar 100% clear on GARF's importance — sees GARF above all museums, connecting artists' information with museums, art historians, galleries and auction houses (some free, some paid, all accredited). Bloomberg track "smart, a very good idea"; toward Bloomberg we must be clear we support artists. Gunnar called Obrist his "best friend"; Jan shared the dream directly (naive-framing rule superseded); Gunnar doubts Obrist shares GARF's documentation interest — Jan did not argue. Agreed: curators like Gunnar and Obrist should encourage artists to create their own archives. Gunnar sits on the Yoko Ono foundation board with long experience of performance-art documentation discussions. No commitment yet — his name must not be used as a supporter.
- [x] 2026-10-16 (later): Gunnar suggesting specific names; Jan drops David A. Ross (Epstein-ties article in the Independent). Focus list: Therese Möllenhoff (Kistefos), Øivind Storm Bjerke, Audun Eckhoff, Patricia Tveter, Øystein Ustvedt. Jan writing the email to Gunnar himself.
- [x] 2026-10-16: Jan's email to Gunnar SENT (takk for samtalen, David A. Ross dropped with the article link, focus list of five names, thanks for his support). Awaiting his reply; no follow-up unless Jan asks.
- [ ] Jan's hope 2026-10-16: Gunnar may mention GARF to Obrist next time they talk. Hope only — no Obrist or Serpentine outreach, no Bloomberg build on it, no chasing unless Jan asks.
- [ ] 2026-10-16: Gunnar said Barcelona is only 3 hours from his home in the South of France; Jan invited him and Gunnar said it is **likely to happen**. First concrete plan together — still no ambassador/board yes. Jan moves to Barcelona November 2026 (`mem://features/jan-relocating-barcelona`).
- [ ] Send warm thank-you note (draft for Jan's approval)
- [ ] Formal advisory-board invitation (commitment first; funding and Obrist only if he raises them)
- [ ] After commitment: ask for introduction to his contacts close to the Hoffmanns ("her sister!" — warmer route than the cold LUMA letter)
- [ ] Jan's dream (2026-10-02): tell Gunnar he dreams of working with Hans Ulrich Obrist, naive ask "do you know anyone that knows him?" — Gunnar and Obrist co-curated China Power Station, Imagine Brazil and Europe, Europe; tell Gunnar after board commitment. Obrist is Senior Advisor at LUMA Arles, so the Hoffmann route and the Obrist dream converge.
- [ ] Use his open referral offer ("refer to me to anyone in Norway") for Norwegian patrons/institutions
- [ ] Note his boards across Europe + Museum of Montenegro as possible future doors

## Margriet Schavemaker — advisory board candidate (2026-10-01)
- [x] Invitation drafted + revised 2026-10-01 (nothing sent): personal advisory-board invite to margrietschavemaker@gmail.com — 100-year preservation framing, light commitment, no museum pitch. Final close: video call at her convenience, offer to come see her if she's interested. Opening states openly Jan is Norwegian but set up the foundation in The Hague (worked there a lot; Holland good for foundations) — the earlier "neighbours in The Hague / coffee" close was dropped as overclaiming proximity
- [x] Added 2026-10-01: one-line background pointer to the Why GARF Matters page, framed as context ("for background, here is a short page on what the foundation does and why") — tracked link https://globalartistregistry.org/r/MSCHV41 so a page-open signals she read it; placed near the end, before the closing
- [x] Invitation sent by Jan 2026-10-01 to margrietschavemaker@gmail.com (personal advisory-board invite; tracked Why GARF Matters link https://globalartistregistry.org/r/MSCHV41 included before the closing) — awaiting her reply
- [ ] Follow up on her reply: if positive, arrange video call (offer to come see her in person if interested)
- [ ] HOLD the Kunstmuseum Den Haag museum outreach entry while the board invitation is pending — no museum pitch before she answers personally
- [ ] Fit: expert in new forms of collecting, archiving and co-creation; preserving new-media artworks; former Mondriaan Fund advisor, Jan van Eyck Academy supervisory board; based in The Hague where GARF is registered
- [ ] Contact: margrietschavemaker@gmail.com (personal, found at the bottom of her bio page on margrietschavemaker.nl) — use this for the personal board invitation; institutional fallback mschavemaker@kunstmuseum.nl



## Institutional Data Exchange — Gunnar's idea (2026-09-29)
- [x] Drafted one-page concept note: GARF_Institutional_Data_Exchange_Concept_Note.docx (museums/galleries contribute artist data → get verified access in return; artist consent is the hard guardrail)
- [ ] Share with Gunnar (with thank-you note or later); possible pilot via his Montenegro museum connection after he joins the board

## GARF and IAA/USA partner logos (2026-09-01)
- [x] Create a polished GARF logo asset and downloadable logo package
- [x] Place GARF and IAA/USA marks together on the public landing page
- [x] Use the GARF mark as the site favicon


## Portfolio picker data leak (2026-09-01)
- [x] Add owner_id + role_context filters to portfolio artwork picker
- [x] Scope exhibition/series/gallery-view artwork queries to owner + role
- [x] Tighten public artworks RLS to artist-context works only

## Targets document: add "why this matters to artists" (2026-09-03)
- [x] Add a section to GARF_Targets_and_Long_Term_Goals explaining why GARF matters to artists and their heirs, collectors, institutions and art historians
- [x] Generate v3 PDF

## Dutch collections outreach — Why GARF Matters (2026-09-08)
- [x] Build public /why-garf-matters page from the Why GARF Matters PDF
- [x] Add route + tracked-link destination
- [x] Update corporate_collections email guidance: per-work donation ask (EUR 1-5/work) + auto tracked link to the page
- [x] Change ask to a single concrete EUR 5 per contemporary work
- [x] Bank transfer details on /donate (interim until Stripe cards arrive): IBAN, BIC ABNANL2A, KvK
- [ ] Activate Stripe once the bank cards arrive
- [ ] User to select Dutch contacts on Alliance Outreach and generate/send

## Statement of Support (2026-09-12)
- [x] Public /statement-of-support page with optional public listing
- [x] Foundation admin view of signatories (export/contact base)

## Artist Websites (2026-09-14)
- [x] artist_websites table + public get_artist_site lookup (slug or approved custom domain)
- [x] "My Website" dashboard page: on/off, slug, home/about/contact content, work selection
- [x] Public site pages /site/:slug (Home, Works, About, Contact) + own-domain serving
- [x] Home page choices: portrait, featured artwork, or opening works grid
- [x] Visual artwork selection with image list and expandable series
- [ ] Set setup + annual fee amounts before launch
- [ ] Wire billing to Stripe once cards arrive (lifetime fee model, legacy mode on death)
- [ ] Foundation custom-domain approval UI (currently manual)

## Scanning service (deferred, 2026-09-16)
- [ ] Catalogue and document scanning offered as a GARF service. On hold until scanner costs are known; likely based in the Netherlands or Germany. Then decide: provider directory vs request form, who may provide, pricing display, whether scans upload straight into the artist archive.

## Estate handover retry (2026-09-17)
- [x] Keep handovers waiting and retryable until the heir has a matching account and archive access is granted

## Registrar presentation pages (2026-09-17)
- [x] registrar_entries + registrar_entry_images tables, get_registrar_presentation RPC
- [x] Public presentation page: career, education, selected project work with photos, systems, areas of work
- [x] Registrar-owned editor at /registrar/presentation (add/reorder/delete entries, photos with captions, visibility)
- [x] Freelance availability: open to work, availability note, rate indication, travel
- [x] Registrar portal review (2026-09-17): client workspace covers archive management; Documents section added (uploads stored in the client's own archive, registrar storage policies added); credentials page at /registrars/{id} with editor at /registrar/presentation, linked from the registrar home

- [x] Merge welcome letters into role-aware Getting started overview; add collector and registrar welcomes; mark old queue welcomed.

## Partnership outreach — awaiting replies (2026-09-23)
- [x] TAAT (The African Arts Trust) — emailed, awaiting reply. If yes, name in DOEN proposal + ask for 1–2 East African grantee sub-partners.
- [x] DARIAH / DANS — emailed, awaiting reply. Goal: join working group as Cooperating Partner; strengthens DOEN "well embedded".
- [x] Culture Helps Solidarity consortium — emailed all four (ECF, Insha Osvita, zusa, VETERANKA). Awaiting any reply to co-apply for displaced Ukrainian artists' archives project.
- [x] Kastanje video call held (2026-09-28); agreed to send Mariana a formal partner invitation (tasks, budget share, GARF contribution).
- [x] Kastanje invitation sent by Jan 2026-09-28: budget split left open (not agreed on the call — €10,000 figure removed; split to be agreed together once partners confirm).
- [x] Third partner enquiry sent by Jan 2026-09-28: Mystetskyi Arsenal (Kyiv; office@artarsenal.gov.ua; Dir. Gen. Olesia Ostrovska-Liuta). IZOLYATSIA still in conversation as alternative; fallback €20,000 with Kastanje + GARF.
- [x] Mystetskyi Arsenal declined (no capacity) but copied in Dir. Gen. Olesia Ostrovska-Liuta and gave a real recommendation — send a proper thank-you.
- [x] UFDA partner enquiry sent by Jan 2026-09-30 via their website contact form ("Dear UFDA team", plain text, asked to be forwarded to the right person). IZOLYATSIA remains the backup.
- [x] UFDA replied (Anna Cherevko, Head of Operations, is now the contact — Yehor asked the same seven points earlier). Final reply prepared for Jan's approval, addressed to Anna, covering all seven points (scope, UFDA's role, 15-artist pilot, workflow, timeline, €30,000 three-partner tier, outputs/responsibilities) + 1-page project brief written.
- [ ] Send UFDA reply to Anna Cherevko with GARF_UFDA_Project_Brief.docx attached (pilot figure approved by Jan: 15 artists); reply text delivered to Jan 2026-10-07, ready to copy-send; arrange call next week.
- [ ] Await replies from Kastanje, IZOLYATSIA; confirm third partner for the €30,000 tier.
- [ ] DOEN proposal: insert TAAT + sub-partners once confirmed; sanity-check €150k ask.

## Monitor China traffic (2026-09-23)
- [ ] Watch China in weekly analytics country breakdown (16 visitors this week, 3rd after NO/US, organic)
- [ ] If sustained/growing over several weeks, consider China-focused outreach (artist association / curators' network)

## Public navigation consistency (2026-09-26)
- [x] Use the main page's logo, menu order and links across the nine agreed public pages
- [x] Provide a compact menu at narrower widths; leave the signed-in workspace unchanged

## Collector portfolio presentation (2026-09-27)
- [x] Combine medium and support as “Medium on Support” without a repeated support line
- [x] Show Reserve price on owner and shared portfolio views, falling back to Current market value

## Public menu typography (2026-09-27)
- [x] Match About's eyebrow, heading, description, alignment, and spacing across the nine public menu pages
- [x] Bring secondary headings and readable text closer to About's type scale where inconsistent

## Artist invitations from institution/gallery data (on hold — Jan designing the approach)
- [ ] Invite artists found in gallery rosters / institution data to start catalogue work; Foundation reviews every invitation before sending. What the artist receives is still to be decided by Jan.
- [ ] Lead: Audun Eckhoff (Norwegian art historian), contact details coming from the Swedish restorer.
- [ ] Idea: explore a Lovable cooperation, since this could grow faster than GARF can finance.

## Gunnar's museum & gallery pitch (2026-09-30)
- Gunnar: contact museums (collection holdings) and galleries (rosters) asking for documentation on contemporary artists — very short pitch, max 3 points, understanding tone.
- [x] Both pitches drafted (museum + gallery, 3 points each, exchange + consent guardrail).
- [x] Reply to Gunnar's warm follow-up (gb.kvaran@gmail.com, sent 2026-09-30) asking for his feedback on the pitches — sent by Jan 2026-09-30.
- [ ] After Gunnar's feedback: start Norwegian institutions first, using Gunnar's name as referral, reviewed batches.
- [x] Add Norwegian review batch to Alliance Outreach: 17 active commercial galleries and 19 contemporary-art museums/institutions; Golsa replaced by Eiklid/Rusten; Høyersten Contemporary (Bergen) added 2026-09-30. Nothing sent.
- [x] Trondheim additions added 2026-10-01: K.U.K. (Kjøpmannsgata Ung Kunst) and PoMo. Batch now 18 galleries + 20 museums.
- [x] Jan completed all missing contact details on Norwegian and Dutch batches (2026-10-01); Cobra Museum category label aligned. Galleri Blunk intentionally has no named contact (student-run, rotating board). Still "To contact", nothing sent.
- [x] Galleri Blunk (Trondheim) moved to "On hold" (2026-10-01): Google lists it permanently closed, site last edited 2023. Keep in batch; when approached use preservation-only pitch, sent last — or revisit via K.U.K./PoMo. Trondheim is now led by K.U.K. and PoMo.

## Pitch approach revised — simpler ask (2026-10-01)
- [x] Jan revised the approach: galleries get a yes/no question (are you positive to sharing your documentation with your artists when they create a free GARF account to build a complete catalogue of their production?) — if yes, gallery provides artist names + emails only; NO archive access offered to galleries. Museums are asked for contemporary artists in the collection with, per artist: name, approximate number of works, contact details — building a collected-artists list with work counts; verified archive access kept as the museum thank-you.
- [ ] Rewrite museum + gallery drafts (EN + NO) to the new wording; refresh the short note to Gunnar (draft ready in chat).
- [ ] Dutch-language versions of the new pitches before any Dutch sends.
- Drafts prepared (museum + gallery version), presented for Jan's approval — nothing sent.
- Ties to Institutional Data Exchange: contribute documentation → verified access; artist consent guardrail; docs used only to identify and invite the artist (orphan artworks flow).

## Dutch batch — same exchange pitch, smaller scale (2026-09-30)
- Context: ANBI application in the Netherlands makes Dutch institutional visibility valuable.
- [x] Added review batch `netherlands_institutions_2026` to Alliance Outreach: 10 museums/institutions + 8 contemporary galleries, all with publicly listed emails, all "to contact". Nothing sent.
- Note: West Den Haag is a non-profit exhibition space (formerly Galerie West), listed under institutions; Rijksakademie included for alumni documentation. Mondriaan Fonds left out (funder, not a collection holder).
- [ ] Send in small reviewed batches after Gunnar's feedback on the pitch wording; Dutch-language version of the pitch to be drafted before sending.

## 2026-10-01 (sent 2026-09-30)
- [x] Rewritten email to Gunnar (what-GARF-is-first pitch, 3 points + ask) sent 2026-09-30.
- [x] Gunnar's feedback received 2026-10-01: needs time; his main concern is the **legal relationship to the artists** — unsure whether artists must be enrolled before GARF contacts institutions holding their data.
- [x] Jan replied to Gunnar 2026-10-01 with the actual mechanism: documentation is never placed in a profile under the artist's name; it goes into a temporary bulk database, then the artist is contacted and invited to build their own archive. Lighter option: names-only list so we can contact the artists directly. Jan expects Gunnar's reply soon.

When Gunnar replies: his concern was the legal relationship to the artists; the answer is the orphan-works holding database (no artist-named profiles, artist claims their own archive). Expect a quick reply to Jan's 2026-10-01 explanation.
- [x] Pitches adjusted 2026-10-01 to the two-option ask: (1) share documentation → temporary holding database → artist invited, decides alone, deleted if declined; (2) names-only list → we contact the artists. Museum (EN + NO), gallery (EN) drafts updated; Dutch-language version still to be drafted before Dutch sends.
- [x] Short reply to Gunnar sent by Jan 2026-10-01 (simplified ask: galleries = yes/no + names/emails, no archive access; museums = names + work counts + contacts, archive access as museum thank-you). Awaiting his reply; on his go-ahead, Norwegian batch starts (Gunnar as referral, Astrup Fearnley + Audun Eckhoff first).
- [ ] After Gunnar's go-ahead: start Norwegian institutions first (Gunnar as referral), reviewed batches; Norwegian-language pitches ready (museum version drafted); Dutch-language pitch draft before Dutch batch sends.

## Strategy change — artists first (Gunnar, 2026-10-05)
- Gunnar's advice: recruit 10–20 artists first (free CR, run by GARF); then, WITH each artist's consent (they hold copyright), contact institutions for their documentation. Legally stronger + builds artist goodwill.
- [x] Fredrik Værslev already on board (artist #1).
- [ ] Jan calls Gunnar Wednesday 2026-10-07 (after IAA-Europe symposium, Malmö, 2026-10-06).
- [x] Gunnar supplied six suggested recipients 2026-10-07: Tori Wrånes, Ida Ekblad, Matias Faldbakken, Frida Orupabo, Sandra Mujinga, and Elmgreen & Dragset; Fredrik Værslev already involved. He offered help with email addresses.
- [x] Drafted six individual artist-first invitations for Jan's review in GARF_Gunnar_Artist_Invitation_Drafts.docx: authenticity, documentation, long-term historical overview; free artist-controlled catalogue infrastructure, no transfer of copyright or ownership; artists request institutional extracts themselves. Norwegian for five individual artists, English for Elmgreen & Dragset. Six one-page letters visually checked; document validation passed. Nothing sent; recipient addresses await Gunnar or official-source verification.
- [x] Addresses received from Fredrik's round 2026-10-08: Ida Ekblad (ida@computerprincess.com), Matias Faldbakken (matias.faldbakken@gmail.com), Frida Orupabo (fridaorupabo@gmail.com). Added as "Til:" lines in the drafts document; verified one page each. Ready to send.
- [x] 2026-10-09: Matias Faldbakken's second address matias-f@online.no is no longer in use (Jan). Removed from the drafts; only matias.faldbakken@gmail.com remains for him. Saved as GARF_Gunnar_Artist_Invitation_Drafts_v3.docx.
- [ ] Still no address: Sandra Mujinga only — awaiting Fredrik or Gunnar. Tori Wrånes (toriwraanes@gmail.com) and Elmgreen & Dragset (mail@elmgreen-dragset.com) already supplied 2026-10-07.
- [ ] Complete the first group of 10–20 artists; consider Fredrik's introductions for further names.
- [ ] Simple artist consent/authorisation letter: artist asks named institutions to share their documentation with GARF.
- [ ] Institutional batches (NO/NL/international) paused until consents exist; re-word asks as "on behalf of artist X".
- [x] International galleries batch added to outreach 2026-10-01: 51 major galleries (White Cube, Hauser & Wirth, Gagosian, Pace, Zwirner, etc.) tagged international_galleries_2026, all "to contact", no emails yet — research official emails before any send. Non-gallery entries from source list (collectives, Rebuild Foundation, SCCA, Studio Tomas Saraceno, arebyte) excluded. Nothing generated or sent. CLEARING moved to "On hold" 2026-10-01 (closed Aug 2025, NY + LA; Brussels entity now independent under Lodovico Corsini — preservation-only pitch if ever approached). CLEARING contact details added 2026-10-01 from their live contact page: pip@c-l-e-a-r-i-n-g.com, NY + LA addresses/phones.
- [x] Closed-gallery preservation pitch approved by Jan 2026-10-01 as the standing template for closed galleries (CLEARING first, Galleri Blunk when approached): personal letter to the founder, ask them to forward the free-account suggestion to their artists (we provide the forwardable text + help artists start), plus offer to preserve the gallery's own exhibition archive free of charge. Saved to project memory; nothing sent.
- [x] Peres Projects (Berlin) added to the closed-gallery track 2026-10-03: declared insolvent by Amtsgericht Charlottenburg (opened April 2025); administrator Christian Otto (HWW, christian.otto@hww.eu) controls company dispositions and should receive the gallery-archive preservation offer; founder Javier Peres (jp@ / javier@peresprojects.com) gets the personal letter + forwardable artist text. Both letters approved by Jan and SENT 2026-10-04; entry marked contacted with follow-up note (~2 weeks). Final texts preserved in /mnt/documents/Peres_Projects_letters.docx.
- [x] Mega-gallery pitch adapted 2026-10-01: same simplified ask, adds scale acknowledgment (no obligation to cover whole roster, gallery chooses which artists). Wording approved by Jan; nothing sent. Emails still to be researched per gallery.
- [ ] IACCCA collectors approach (approved 2026-10-01): museum-style ask (names + work counts + contacts), but thank-you access is SCOPED — collector sees only archives of artists in their own collection who have registered. Requires new permission model (collection-scoped collector access) to be designed/built before any IACCCA sends. Draft pitch prepared; nothing sent.
- [x] IACCCA closing text rewritten 2026-10-01 (Jan's approved wording: names + rough work counts, contact details optional, long lists may be trimmed to artists who would benefit; scoped free access as thank-you). Saved as `iaccca_collections` guidance in generate-outreach-email — IACCCA-tagged targets now skip the donation ask. Nothing sent.

## Stroom Den Haag — The Hague Artists database (2026-10-03)
- [x] Reviewed https://www.thehagueartists.nl/information: Stroom-run database of 1,000+ professional artists living/working in The Hague; artists maintain their own portfolios + CVs; searched by curators, commissioning clients, galleries, Stroom advisory committees. Contact: hknl@stroom.nl, +31 70 365 8985.
- [x] Added to the Dutch batch 2026-10-03 (Jan approved): Stroom Den Haag (The Hague Artists database) in `alliance_outreach_targets`, tag `netherlands_institutions_2026`, status "to contact", verified public contact hknl@stroom.nl. Dutch batch now 11 institutions + 8 galleries. Partnership pitch (not rescue): database is a discovery tool with no preservation guarantee; exchange pitch, Dutch-language version still required before sending. Nothing sent.

## Research-project framing + Cultuurfonds (2026-10-02)
- [ ] Decide with Jan: frame the museum/gallery questions as part of a research project on securing digital artists' documentation for the future (one framing line in the pitches; honest — the curator/registrar needs analysis is real research). Cultuurfonds application possible via Ingvar's overview (document not yet shared).
- [ ] Ingvar has made an Excel overview of possible applications (Cultuurfonds among them) — not yet shared with us; ask Jan to upload it so we can map applications to projects.
- [ ] Cultuurfonds requires a draft application **4 months before project start** — work backwards from a chosen start date once Ingvar's sheet is reviewed.
- [ ] Jan's idea (2026-10-02): the museum/gallery outreach as now planned doubles as the research project's first step — the replies give us a lead on how to run it. Use step one to draft how we want to run the project.
- [ ] Longer arc: if the research project lands well, it could become what the EU wants — positioning for a much larger EU-scale project later (Creative Europe consortium memory exists).

## Curator needs-analysis validation — first reply (2026-10-02)
- [x] First curator reply received from **Steffen Gregersen Håndlykken**, curator at Haugar kunstmuseum (Tønsberg); also chair of Arrangørutvalget for visuell kunst 2026–27, former UKS chair and 1857 co-founder. Answers: studio visits remain the top tool, nothing substitutes them; GARF's value = building lists, clearing rights, organising transport, and a better overview of available works per artist. Artist-authored records trusted IF identity verified + institutions co-sign. Institution willing to confirm hosted exhibitions IF it is easy to do. Single biggest item: image rights clearance — most time-consuming, should be off-loadable to a system.
- [x] Permission to quote Håndlykken's reply in the DOEN proposal / needs-analysis: Jan is in direct contact with Steffen and will ask him by phone.
- [ ] **Open question to Steffen (by phone):** how does Haugar actually clear image rights today? Fold the answer into C4 (rights-clearance workflow) design and the needs-analysis.
- [ ] **Second input same day:** Jan will also ask his ex-wife over dinner (2026-10-02) — input pending; ask what her art-world role is so her answer is logged with the right context.
- [ ] Map answers to feature ranks: strengthens C4 (rights-cleared images → make rights clearance a workflow, not just a filter), C3 (institutional attestations — keep the confirm flow one-click simple), C6/C8 (available-works overview per artist), R1 (co-signed due diligence).
- [ ] Decide with Jan: send a short thank-you reply (and possibly one follow-up question about how they clear rights today).

## Martin Gelin — journalist follow-up (2026-10-07)
- [x] Introduction letter drafted and delivered as GARF_Martin_Gelin_Introduction.docx: presents GARF + Jan's authentication background (co-funded Europe's most advanced technical art research lab; all large auction houses as clients). Information-only, no ask.
- [ ] Send letter to Martin Gelin; board invitation only later, once good contact exists.
- [ ] Note his book "Art as Soft Power" (Swedish, English edition coming) — possible future hook.

## IAA Europe partner-letter campaign (2026-10-07)
- Master partner letter built from Jan's letter to Marie (Chair, Billedkunstnernes Forbund / IAA-Denmark): NO version ready to send + EN template with [bracketed] fields for all other organisations. Delivered as GARF_IAA_Partner_Letter_Marie_and_Template.docx.
- All letter links verified live (join/iaa-denmark, garf-logo.png, garf-org-button.png); partner row iaa-denmark exists and is active with dashboard key.
- Added closing section: free guarantee (free registration, artists own/control archives, handover to chosen heirs) + offer of short video call.
- Next: send Marie's letter; then adapt the EN template per country — fetch each org's dashboard key from partner_organisations before sending.

## Caroline McCormick — UK funding adviser (2026-10-08)
- [x] Video meeting held 2026-10-08: GARF asked about funding help, told her honestly that GARF has little money; she said she would like to help with her best tips. Caroline@achates.org.uk (verified by Jan).
- Roles: Chair of a Foundation's Board of Trustees; Director of Achates (cultural sector consultancy); 2019 Achates Philanthropy Prize speech.
- [ ] Do NOT draft or send any letter to Caroline — Jan did not ask for one. Wait until he says what he wants.
- [x] Her follow-up guidance (2026-10-08): name-drop ambassadors as supporters when approaching Bloomberg; sharpen the why-this-matters message first; Jan will ask her how to run the outreach once he has enough ambassadors; she is open to frequent calls.
- [ ] Build the ambassador base and confirm each supporter's permission to be named.
- [ ] Sharpen the core "why this matters" message into one page.
- [ ] Jan asks Caroline how to do the outreach when the ambassador base is strong enough.

## Update 2026-10-08
- [x] UFDA reply + brief sent to Anna Cherevko — awaiting reply / call next week
- [x] UFDA replied 2026-10-13 (Anna Cherevko): positive but four clarification areas — artist pool/locations, phased digitisation logistics, UFDA keeps control of master files (no third-party sole storage), and independence from any Russian-affiliated GARF relationships. Saved in mem://features/ufda-collaboration.md.
- [x] Reply sent to Anna Cherevko 2026-10-13 (from GARF_UFDA_Reply_Anna_DRAFT.docx): good possibility to cooperate, keep it simple, cooperation must fit GARF's user terms (sent to her), plus the five custody points, the clean Russian-organisation answer, UFDA pays for any professional photography it wants, and a one-page roles/budget split. Awaiting her reply.
- [ ] UFDA's reaction to the user terms and the five custody points — then artist pool, geography, archive volume and UFDA budget share. Do not chase unless Jan asks.
- [x] Jan confirmed 2026-10-13: GARF has never had any projects with any Russian organisations — the UFDA independence condition can be answered cleanly.
- [x] Jan's position 2026-10-13: professional photographers are NOT needed for photo documentation — artists must be able to take proper photographs themselves for artwork identification, otherwise they can never take control of their own documentation. UFDA's photographer-fee cost line must be revised. Saved in mem://features/artist-photo-documentation.md.
- [x] Martin Gelin letter sent
- [x] Jan reviewed the six Gunnar artist drafts
- [ ] Find direct artist emails for the six (no gallery pass-on) — asked Fredrik first 2026-10-08; if he has none of them, ask Gunnar. Never a gallery address.

## Oslo gallery meeting — Gallery Fineart (planned, week of 2026-10-13)
- [ ] Jan meets **Gallery Fineart** (Oslo) next week. His planned ask: the gallery contacts its artists and offers the documentation it holds for them, telling them it can be uploaded at GARF.
- **Scope (Jan, 2026-10-08):** in principle the documentation they hold covers **all artists who have exhibited with them over the years** — not only the current roster. So the ask reaches former exhibiting artists too, which makes this close to the closed-gallery preservation model (a gallery reaching back across its own exhibition history).
- Note: gallery-initiated variant of the gallery ask — the gallery itself reaches out instead of only passing names/emails to GARF. Artist consent still applies: the artist decides what to upload and whether to join.
- [ ] Meeting date to be added; outcome recorded after the meeting.
- [ ] Ask at the meeting how far their records actually go back and in what form (digital/physical), so we know how many former artists the offer could reach.
- Public-site check (2026-10-08, fineart.no/arkiv/utstillinger): the visible archive lists only recent 2026 shows (Henrik Placht, David Yarrow, Zhuang Hong-yi, Christoffer Fjeldstad, Bjarne Melgaard, collective show, Albert Watson, Frans Widerberg, Julia Fullerton-Batten...). Each show article carries its own text plus ~45 photos, so installation views exist digitally per exhibition — but no public pagination or year archive, so older records can't be confirmed from the site. They also run a webshop and auction side alongside exhibitions.
  - Use at the meeting: ask how far back the internal exhibition archive goes and in what form; the public site showing only recent shows makes the hidden archive depth the key question.
- Notes only — no letter to the gallery until Jan asks for one.

## Gunnar Kvaran meeting — 2026-10-15
- [x] Jan met Gunnar today: three-hour conversation, Gunnar **VERY positive**, but **agreed to nothing yet**. Jan expects he will at one point.
- [ ] Gunnar's answer (ambassador / board) still open — he is not a confirmed supporter, so his name is not used anywhere yet, and the Obrist dream stays unraised until there is a yes.
- [ ] No follow-up letter to Gunnar unless Jan asks for one.
- [x] Same day: Jan had a good meeting with **Morten Qvale**, photographer — outcome saved to `mem://features/morten-qvale-contact`; no role, no letter, nothing sent.

## University research access (2026-12-21)
- [x] University registers, GARF approves, the registering person adds employees; employees search artists and ask for access with a research purpose; only the artist approves, declines or withdraws; read-only works view without prices, locations or private notes.
- [ ] Not exercised with a real second account (university employee asking, artist approving). Exhibitions and CV are not part of the research view yet.
