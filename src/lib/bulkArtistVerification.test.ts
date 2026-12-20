import { beforeEach, describe, expect, it, vi } from "vitest";
const mock = vi.hoisted(() => ({ requests: [] as { collector_artwork_id: string; status: string }[], rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: mock.rpc, from: () => {
  let ids: string[] = [];
  const chain: Record<string, (...args: unknown[]) => unknown> = {};
  chain.select = () => chain; chain.eq = () => chain;
  chain.in = (_column, list) => { ids = list as string[]; return chain; };
  chain.then = (resolve: unknown) => (resolve as (v: unknown) => unknown)({ data: mock.requests.filter(r => ids.includes(r.collector_artwork_id)), error: null });
  return chain;
} } }));
import { chosenArtist, planBulkVerification, sendBulkVerification, type ArtistGroup } from "./bulkArtistVerification";

const fredrik = { user_id: "fredrik", full_name: "Fredrik Værslev", global_artist_id: 100005 };
const work = (id: string, artist_name: string | null, canonical: number | null = null) => ({ id, title: id, artist_name, canonical_global_artwork_id: canonical });
const group = (artists: typeof fredrik[], ids = ["a", "b"]): ArtistGroup => ({ key: "fredrik værslev", name: "Fredrik Værslev", works: ids.map(id => work(id, "Fredrik Værslev")), artists });

beforeEach(() => {
  mock.requests = [];
  mock.rpc.mockReset().mockImplementation((name: string) => Promise.resolve({ error: null, data: name === "find_identity_artists" ? [fredrik] : null }));
});

describe("sending several collector works to an artist", () => {
  it("leaves out verified and waiting works and looks each artist name up once", async () => {
    mock.requests = [{ collector_artwork_id: "waiting", status: "pending" }, { collector_artwork_id: "declined", status: "rejected" }];
    const plan = await planBulkVerification([
      work("new", "Fredrik Værslev"), work("declined", " fredrik værslev "), work("waiting", "Fredrik Værslev"),
      work("done", "Fredrik Værslev", 100539), work("anon", "  "),
    ], "collector");
    expect(plan.groups).toHaveLength(1);
    expect(plan.groups[0].works.map(w => w.id)).toEqual(["new", "declined"]);
    expect(plan.pending.map(w => w.id)).toEqual(["waiting"]);
    expect(plan.verified.map(w => w.id)).toEqual(["done"]);
    expect(plan.unnamed.map(w => w.id)).toEqual(["anon"]);
    expect(mock.rpc).toHaveBeenCalledTimes(1);
  });

  it("never chooses between two artists with the same name", async () => {
    const two = group([fredrik, { ...fredrik, user_id: "other", global_artist_id: 100900 }]);
    expect(chosenArtist(two, {})).toBe("");
    expect((await sendBulkVerification([two], {}, false)).sent).toEqual([]);
    expect(mock.rpc).not.toHaveBeenCalled();
    await sendBulkVerification([two], { [two.key]: "other" }, false);
    expect(mock.rpc).toHaveBeenCalledWith("send_collector_verification_with_photo", expect.objectContaining({ _artist_id: "other" }));
  });

  it("sends nothing for an artist the collector left out or who is not registered", async () => {
    const one = group([fredrik]);
    await sendBulkVerification([one, group([])], { [one.key]: "none" }, false);
    expect(mock.rpc).not.toHaveBeenCalled();
  });

  it("keeps the collector's name private unless shared, and adds no provenance", async () => {
    await sendBulkVerification([group([fredrik], ["a"])], {}, false);
    expect(mock.rpc).toHaveBeenCalledWith("send_collector_verification_with_photo", { _collector_artwork_id: "a", _artist_id: "fredrik", _share_name: false, _provenance: "", _allow_photo_copy: false });
  });

  it("continues after a refused work and reports it", async () => {
    mock.rpc.mockImplementation((_name: string, args: { _collector_artwork_id: string }) => Promise.resolve({ error: args._collector_artwork_id === "a" ? { message: "This work is already awaiting the artist" } : null, data: null }));
    const result = await sendBulkVerification([group([fredrik])], {}, true);
    expect(result.sent.map(w => w.id)).toEqual(["b"]);
    expect(result.failed).toEqual([expect.objectContaining({ message: "This work is already awaiting the artist" })]);
  });
  it("passes explicit photograph permission to every work in a bulk send", async () => {
    await sendBulkVerification([group([fredrik])], {}, false, undefined, true);
    expect(mock.rpc).toHaveBeenCalledTimes(2);
    for (const [, args] of mock.rpc.mock.calls) expect(args._allow_photo_copy).toBe(true);
  });

});
