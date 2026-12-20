import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
const mock = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], rpc: vi.fn(), query: vi.fn(), invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: mock.rpc, functions: { invoke: mock.invoke }, storage: { from: (bucket: string) => ({ getPublicUrl: (path: string) => ({ data: { publicUrl: `https://cdn.test/${bucket}/${path}` } }) }) }, from: (table: string) => {
 let offset = 0; let end = 100;
 const chain: Record<string, (...args: unknown[]) => unknown> = {};
 for (const key of ["select", "eq", "order", "limit", "in", "range", "ilike", "or"]) chain[key] = (...args) => {
   mock.query(table, key, ...args);
   if (key === "range") { offset = Number(args[0]); end = Number(args[1]) + 1; }
   return chain;
 };
 chain.then = (resolve: unknown) => (resolve as (value: unknown) => unknown)({ data: table === "artworks" ? [{ id: "artist-work", title: "Untitled window", global_artwork_id: 100539 }] : mock.rows.slice(offset, end), error: null });
 return chain;
} } }));
import { ArtistArtworkIdentityInbox, ArtworkIdentityNumber, CollectorArtworkIdentity, catalogueSearchFilter } from "./ArtworkIdentityMatch";
const props = { artworkId: "collector-work", userId: "collector", ownerId: "collector", roleContext: "collector", work: { global_artwork_id: 101497 }, onChanged: vi.fn() };
function show(child: React.ReactNode) { return render(<MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{child}</QueryClientProvider></MemoryRouter>); }
beforeEach(() => { mock.rows = []; mock.invoke.mockReset(); mock.query.mockClear(); mock.rpc.mockReset().mockImplementation((name: string) => Promise.resolve({ error: null, data: name === "find_identity_artists" ? [{ user_id: "artist", full_name: "Fredrik Værslev", global_artist_id: 100005 }] : name === "verify_collector_artwork" ? "artist-work" : null })); });
describe("artwork matching controls", () => {
 it("sends a collector proposal, not an approval", async () => {
  show(<CollectorArtworkIdentity {...props} />);
  const send = await screen.findByRole("button", { name: "Send work to artist" });
  expect(await screen.findByText(/GARF has an artist with the same name/)).toBeInTheDocument();
  expect(screen.queryByLabelText("Artist’s GAWID number")).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Provenance to share with the artist (optional)"), { target: { value: "Acquired from the gallery" } });
  fireEvent.click(send);
  await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("send_collector_verification_with_photo", { _collector_artwork_id: "collector-work", _artist_id: "artist", _share_name: false, _provenance: "Acquired from the gallery", _allow_photo_copy: false }));
 });
 it("shows only a temporary collection reference while awaiting artist approval", async () => {
  mock.rows = [{ status: "pending" }]; show(<CollectorArtworkIdentity {...props} />);
  expect(await screen.findByText(/Awaiting the artist’s approval/)).toBeInTheDocument();
  expect(screen.getByText("Temporary collection reference: COL-00101497")).toBeInTheDocument();
  expect(screen.queryByText("GAWID-00101497")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Verify selected work" })).not.toBeInTheDocument();
  expect(screen.queryByRole("img", { name: "Artist verified: artwork match approved" })).not.toBeInTheDocument();
 });
 it("shows the approved artist number and preserves the collection reference", () => {
  show(<CollectorArtworkIdentity {...props} work={{ global_artwork_id: 101497, canonical_global_artwork_id: 100539 }} />);
  expect(screen.getByText("GAWID-00100539")).toBeInTheDocument();
  expect(screen.getByText(/Collection reference: COL-00101497/)).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "Artist verified: artwork match approved" })).toBeInTheDocument();
 });
 it("shows the approved icon in collector mode without relying on record verification status", () => {
  localStorage.setItem("activeRole", "collector");
  show(<ArtworkIdentityNumber work={{ global_artwork_id: 101497, canonical_global_artwork_id: 100539 }} />);
  expect(screen.getByRole("img", { name: "Artist verified: artwork match approved" })).toBeInTheDocument();
  localStorage.removeItem("activeRole");
 });
 it("does not give an unmatched number an artist-approved icon", () => {
  show(<ArtworkIdentityNumber work={{ role_context: "collector", global_artwork_id: 101497, canonical_global_artwork_id: null }} />);
  expect(screen.getByText("Temporary collection reference: COL-00101497")).toBeInTheDocument();
  expect(screen.queryByRole("img", { name: "Artist verified: artwork match approved" })).not.toBeInTheDocument();
 });
 it("offers no matching control for a registrar or a different owner", () => {
  show(<CollectorArtworkIdentity {...props} userId="registrar" />);
  expect(screen.queryByRole("region")).not.toBeInTheDocument();
 });
 it("lets the artist verify against an existing catalogue record", async () => {
  mock.rows = [{ id: "request", artist_artwork_id: "artist-work", status: "pending", collector_details: { title: "Åpent Vindu #3", number: 101497 } }];
  show(<ArtistArtworkIdentityInbox userId="artist" />);
  const approve = await screen.findByRole("button", { name: "Verify selected work" });
  expect(approve).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Search my catalogue manually" }));
  fireEvent.change(screen.getByPlaceholderText("Search by title or series"), { target: { value: "Window" } });
  fireEvent.click(await screen.findByRole("radio", { name: /Untitled window/ }));
  await waitFor(() => expect(approve).toBeEnabled());
  fireEvent.click(approve);
  await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("verify_collector_artwork", { _request_id: "request", _artist_artwork_id: "artist-work" }));
  expect(mock.query).toHaveBeenCalledWith("artworks", "eq", "owner_id", "artist");
  expect(mock.query).toHaveBeenCalledWith("artworks", "eq", "role_context", "artist");
 });
 it("filters pending requests before paging and reaches older pending requests", async () => {
  mock.rows = Array.from({ length: 51 }, (_, index) => ({ id: `request-${index}`, artist_artwork_id: "artist-work", status: "pending", collector_details: { title: `Collector work ${index}`, number: 101497 } }));
  show(<ArtistArtworkIdentityInbox userId="artist" />);
  expect(await screen.findByRole("button", { name: "Load more matches" })).toBeInTheDocument();
  expect(mock.query).toHaveBeenCalledWith("artwork_identity_requests", "eq", "status", "pending");
  expect(screen.queryByRole("heading", { name: /^Collector work 50$/ })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Load more matches" }));
  expect(await screen.findByRole("heading", { name: /^Collector work 50$/ })).toBeInTheDocument();
  expect(mock.query).toHaveBeenCalledWith("artwork_identity_requests", "range", 50, 99);
 });
 it("requires the artist to choose an existing work or explicitly add a new one", async () => {
  mock.rows = [{ id: "request", artist_artwork_id: null, collector_details: { title: "Unregistered work" } }];
  show(<ArtistArtworkIdentityInbox userId="artist" />);
  expect(await screen.findByRole("button", { name: "Verify selected work" })).toBeDisabled();
  fireEvent.click(screen.getByLabelText("Not yet in my catalogue — add this as a new work"));
  fireEvent.click(screen.getByRole("button", { name: "Add to my catalogue and verify" }));
  await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("verify_collector_artwork", { _request_id: "request", _artist_artwork_id: null }));
 });
 it("allows the artist to decline without selecting a catalogue record", async () => {
  mock.rows = [{ id: "request", artist_artwork_id: null, collector_details: { title: "Unregistered work" } }];
  show(<ArtistArtworkIdentityInbox userId="artist" />);
  fireEvent.click(await screen.findByRole("button", { name: "Decline request" }));
  await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("decide_artwork_identity", { _request_id: "request", _approve: false }));
 });
 it("does not offer sending when no registered artist has the same name", async () => {
  mock.rpc.mockResolvedValue({ data: [], error: null });
  show(<CollectorArtworkIdentity {...props} />);
  expect(await screen.findByText(/No registered artist has the same name/)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Send work to artist" })).not.toBeInTheDocument();
 });
 it("never chooses between different registered people with the same name automatically", async () => {
  mock.rpc.mockResolvedValue({ data: [{ user_id: "artist1", full_name: "Alex Smith", global_artist_id: 1 }, { user_id: "artist2", full_name: "Alex Smith", global_artist_id: 2 }], error: null });
  show(<CollectorArtworkIdentity {...props} />);
  expect(await screen.findByRole("button", { name: "Send work to artist" })).toBeDisabled();
  fireEvent.click(screen.getByLabelText("Alex Smith · GAR-00000002"));
  expect(screen.getByRole("button", { name: "Send work to artist" })).toBeEnabled();
 });

 it("shares the collector name only when explicitly selected", async () => {
  show(<CollectorArtworkIdentity {...props} />);
  const send = await screen.findByRole("button", { name: "Send work to artist" });
  expect(screen.getByLabelText("Share my name with the artist")).not.toBeChecked();
  fireEvent.click(screen.getByLabelText("Share my name with the artist"));
  fireEvent.click(send);
  await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("send_collector_verification_with_photo", { _collector_artwork_id: "collector-work", _artist_id: "artist", _share_name: true, _provenance: "", _allow_photo_copy: false }));
 });

 it("searches the artist's catalogue by title or series", async () => {
  mock.rows = [{ id: "request", artist_artwork_id: null, status: "pending", collector_details: { title: "Åpent Vindu #3" } }];
  show(<ArtistArtworkIdentityInbox userId="artist" />);
  fireEvent.click(await screen.findByRole("button", { name: "Search my catalogue manually" }));
  fireEvent.change(screen.getByPlaceholderText("Search by title or series"), { target: { value: "Window" } });
  await waitFor(() => expect(mock.query).toHaveBeenCalledWith("artworks", "or", 'title.ilike."%Window%",series.ilike."%Window%"'));
  expect(mock.query).toHaveBeenCalledWith("artworks", "eq", "owner_id", "artist");
 });
 it("hides the full catalogue and makes no automatic photograph or catalogue requests", async () => {
  mock.rows = [{ id: "request", artist_artwork_id: "artist-work", status: "pending", collector_details: { title: "Submitted work", image_path: "c/photo.png" } }];
  show(<ArtistArtworkIdentityInbox userId="artist" />);
  expect(await screen.findByRole("button", { name: "Suggest matches from the photograph" })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Verify selected work" })).toBeDisabled();
  expect(mock.invoke).not.toHaveBeenCalled();
  expect(mock.query.mock.calls.some(([table]) => table === "artworks")).toBe(false);
  expect(screen.queryByPlaceholderText("Search by title or series")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Search my catalogue manually" }));
  expect(screen.getByPlaceholderText("Search by title or series")).toBeInTheDocument();
  expect(mock.query.mock.calls.some(([table]) => table === "artworks")).toBe(false);
  fireEvent.change(screen.getByPlaceholderText("Search by title or series"), { target: { value: "Window" } });
  expect(await screen.findByRole("radio", { name: /Untitled window/ })).toBeInTheDocument();
  fireEvent.change(screen.getByPlaceholderText("Search by title or series"), { target: { value: " " } });
  expect(screen.queryByRole("group", { name: "Manual catalogue search results" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Hide manual search" }));
  expect(screen.queryByPlaceholderText("Search by title or series")).not.toBeInTheDocument();
 });
 it("keeps filter syntax out of the catalogue search", () => {
  expect(catalogueSearchFilter('a"%_\\b')).toBe('title.ilike."%ab%",series.ilike."%ab%"');
  expect(catalogueSearchFilter("  ")).toBeNull();
 });
 it("suggests works from the photograph without verifying anything", async () => {
  mock.rows = [{ id: "request", artist_artwork_id: null, status: "pending", collector_details: { title: "Åpent Vindu #3", image_path: "c/photo.png" } }];
  mock.invoke.mockResolvedValue({ error: null, data: { suggestions: [{ artwork_id: "suggested-work", title: "Untiled window", year: null, series: "Window painting", global_artwork_id: 100539, image_url: null, confidence: 0.99, reason: "Marks align." }] } });
  show(<ArtistArtworkIdentityInbox userId="artist" />);
  fireEvent.click(await screen.findByRole("button", { name: "Suggest matches from the photograph" }));
  expect(await screen.findByText(/Strong visual match/)).toBeInTheDocument();
  expect(mock.invoke).toHaveBeenCalledWith("suggest-identity-match", { body: { request_id: "request" } });
  expect(mock.rpc).not.toHaveBeenCalledWith("verify_collector_artwork", expect.anything());
  expect(screen.getByRole("button", { name: "Verify selected work" })).toBeDisabled();
  fireEvent.click(within(screen.getByRole("group", { name: "Suggested from the photograph" })).getByRole("radio", { name: /GAWID-00100539/ }));
  fireEvent.click(screen.getByRole("button", { name: "Verify selected work" }));
  await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("verify_collector_artwork", { _request_id: "request", _artist_artwork_id: "suggested-work" }));
 });
 it("offers no photo suggestions when the collector shared no photograph", async () => {
  mock.rows = [{ id: "request", artist_artwork_id: null, status: "pending", collector_details: { title: "No photo" } }];
  show(<ArtistArtworkIdentityInbox userId="artist" />);
  await screen.findByRole("button", { name: "Decline request" });
  expect(screen.queryByRole("button", { name: "Suggest matches from the photograph" })).not.toBeInTheDocument();
 });
 it("requires explicit collector permission to copy a photograph", async () => {
  show(<CollectorArtworkIdentity {...props} />);
  const send = await screen.findByRole("button", { name: "Send work to artist" });
  const consent = screen.getByLabelText("Allow the artist to copy my shared photograph into their catalogue");
  expect(consent).not.toBeChecked();
  fireEvent.click(consent);
  fireEvent.click(send);
  await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("send_collector_verification_with_photo", expect.objectContaining({ _allow_photo_copy: true, _share_name: false })));
 });
 it("offers optional photo reuse only for an explicitly added new work with permission", async () => {
  mock.rows = [{ id: "request", status: "pending", collector_details: { title: "New work", image_path: "c/photo.png", allow_photo_copy: true } }];
  mock.invoke.mockResolvedValue({ data: { artwork_id: "new-artist-work" }, error: null });
  show(<ArtistArtworkIdentityInbox userId="artist" />);
  await screen.findByRole("button", { name: "Verify selected work" });
  expect(screen.queryByLabelText("Use the collector’s photograph for this new work")).not.toBeInTheDocument();
  fireEvent.click(screen.getByLabelText("Not yet in my catalogue — add this as a new work"));
  const reuse = screen.getByLabelText("Use the collector’s photograph for this new work");
  expect(reuse).not.toBeChecked();
  fireEvent.click(reuse);
  fireEvent.click(screen.getByRole("button", { name: "Add to my catalogue and verify" }));
  await waitFor(() => expect(mock.invoke).toHaveBeenCalledWith("copy-collector-photo", { body: { request_id: "request" } }));
  expect(mock.rpc).not.toHaveBeenCalledWith("verify_collector_artwork", expect.anything());
 });
 it("does not copy an old request’s photo without collector permission", async () => {
  mock.rows = [{ id: "request", status: "pending", collector_details: { title: "Old work", image_path: "c/photo.png" } }];
  show(<ArtistArtworkIdentityInbox userId="artist" />);
  fireEvent.click(await screen.findByLabelText("Not yet in my catalogue — add this as a new work"));
  expect(screen.queryByLabelText("Use the collector’s photograph for this new work")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Add to my catalogue and verify" }));
  await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("verify_collector_artwork", { _request_id: "request", _artist_artwork_id: null }));
  expect(mock.invoke).not.toHaveBeenCalled();
 });
 it("does not reuse a collector photo when the artist chooses an existing work instead", async () => {
  mock.rows = [{ id: "request", status: "pending", collector_details: { title: "New work", image_path: "c/photo.png", allow_photo_copy: true } }];
  show(<ArtistArtworkIdentityInbox userId="artist" />);
  fireEvent.click(await screen.findByLabelText("Not yet in my catalogue — add this as a new work"));
  fireEvent.click(screen.getByLabelText("Use the collector’s photograph for this new work"));
  fireEvent.click(screen.getByRole("button", { name: "Search my catalogue manually" }));
  fireEvent.change(screen.getByPlaceholderText("Search by title or series"), { target: { value: "Window" } });
  fireEvent.click(await screen.findByRole("radio", { name: /Untitled window/ }));
  fireEvent.click(screen.getByRole("button", { name: "Verify selected work" }));
  await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("verify_collector_artwork", { _request_id: "request", _artist_artwork_id: "artist-work" }));
  expect(mock.invoke).not.toHaveBeenCalled();
 });

});
