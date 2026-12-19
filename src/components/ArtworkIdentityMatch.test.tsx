import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
const mock = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], rpc: vi.fn(), query: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: mock.rpc, from: (table: string) => {
 let offset = 0; let end = 100;
 const chain: Record<string, (...args: unknown[]) => unknown> = {};
 for (const key of ["select", "eq", "order", "limit", "in", "range"]) chain[key] = (...args) => {
   mock.query(table, key, ...args);
   if (key === "range") { offset = Number(args[0]); end = Number(args[1]) + 1; }
   return chain;
 };
 chain.then = (resolve: unknown) => (resolve as (value: unknown) => unknown)({ data: table === "artworks" ? [{ id: "artist-work", title: "Untitled window", global_artwork_id: 100539 }] : mock.rows.slice(offset, end), error: null });
 return chain;
} } }));
import { ArtistArtworkIdentityInbox, ArtworkIdentityNumber, CollectorArtworkIdentity } from "./ArtworkIdentityMatch";
const props = { artworkId: "collector-work", userId: "collector", ownerId: "collector", roleContext: "collector", work: { global_artwork_id: 101497 }, onChanged: vi.fn() };
function show(child: React.ReactNode) { return render(<MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{child}</QueryClientProvider></MemoryRouter>); }
beforeEach(() => { mock.rows = []; mock.query.mockClear(); mock.rpc.mockReset().mockResolvedValue({ error: null }); });
describe("artwork matching controls", () => {
 it("sends a collector proposal, not an approval", async () => {
  show(<CollectorArtworkIdentity {...props} />);
  const field = await screen.findByLabelText("Artist’s GAWID number");
  fireEvent.change(field, { target: { value: "GAWID-00100539" } });
  fireEvent.click(screen.getByRole("button", { name: "Send match to artist" }));
  await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("propose_artwork_identity", { _collector_artwork_id: "collector-work", _artist_number: 100539 }));
 });
 it("keeps the original number while awaiting artist approval", async () => {
  mock.rows = [{ status: "pending" }]; show(<CollectorArtworkIdentity {...props} />);
  expect(await screen.findByText(/Awaiting the artist’s approval/)).toBeInTheDocument();
  expect(screen.getByText("GAWID-00101497")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Approve match" })).not.toBeInTheDocument();
  expect(screen.queryByRole("img", { name: "Artist verified: artwork match approved" })).not.toBeInTheDocument();
 });
 it("shows the approved artist number and preserves the collection reference", () => {
  show(<CollectorArtworkIdentity {...props} work={{ global_artwork_id: 101497, canonical_global_artwork_id: 100539 }} />);
  expect(screen.getByText("GAWID-00100539")).toBeInTheDocument();
  expect(screen.getByText(/Original collection record: GAWID-00101497/)).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "Artist verified: artwork match approved" })).toBeInTheDocument();
 });
 it("shows the approved icon in collector mode without relying on record verification status", () => {
  localStorage.setItem("activeRole", "collector");
  show(<ArtworkIdentityNumber work={{ global_artwork_id: 101497, canonical_global_artwork_id: 100539 }} />);
  expect(screen.getByRole("img", { name: "Artist verified: artwork match approved" })).toBeInTheDocument();
  localStorage.removeItem("activeRole");
 });
 it("does not give an unmatched number an artist-approved icon", () => {
  show(<ArtworkIdentityNumber work={{ global_artwork_id: 101497, canonical_global_artwork_id: null }} />);
  expect(screen.queryByRole("img", { name: "Artist verified: artwork match approved" })).not.toBeInTheDocument();
 });
 it("offers no matching control for a registrar or a different owner", () => {
  show(<CollectorArtworkIdentity {...props} userId="registrar" />);
  expect(screen.queryByRole("region")).not.toBeInTheDocument();
 });
 it("lets the artist approve the specific request", async () => {
  mock.rows = [{ id: "request", artist_artwork_id: "artist-work", status: "pending", collector_details: { title: "Åpent Vindu #3", number: 101497 } }];
  show(<ArtistArtworkIdentityInbox userId="artist" />);
  const approve = await screen.findByRole("button", { name: "Approve match" });
  await waitFor(() => expect(approve).toBeEnabled());
  fireEvent.click(approve);
  await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("decide_artwork_identity", { _request_id: "request", _approve: true }));
 });
 it("filters pending requests before paging and reaches older pending requests", async () => {
  mock.rows = Array.from({ length: 51 }, (_, index) => ({ id: `request-${index}`, artist_artwork_id: "artist-work", status: "pending", collector_details: { title: `Collector work ${index}`, number: 101497 } }));
  show(<ArtistArtworkIdentityInbox userId="artist" />);
  expect(await screen.findByRole("button", { name: "Load more matches" })).toBeInTheDocument();
  expect(mock.query).toHaveBeenCalledWith("artwork_identity_requests", "eq", "status", "pending");
  expect(screen.queryByText(/Collector work 50/)).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Load more matches" }));
  expect(await screen.findByText(/Collector work 50/)).toBeInTheDocument();
  expect(mock.query).toHaveBeenCalledWith("artwork_identity_requests", "range", 50, 99);
 });
});
