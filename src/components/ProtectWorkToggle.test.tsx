import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
const mock = vi.hoisted(() => ({ protect: vi.fn() }));
vi.mock("@/lib/protectArtworkImages", () => ({ setArtworkProtection: mock.protect }));
import ProtectWorkToggle from "./ProtectWorkToggle";
describe("artist-controlled publication of copied photographs", () => {
 it("does not prepare a public preview until the artist explicitly asks", async () => {
  mock.protect.mockResolvedValue({ processed: 1, failed: 0 });
  render(<ProtectWorkToggle artworkId="new-work" value={true} hasProtectedPreview={false} onChange={vi.fn()} />);
  expect(mock.protect).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Prepare a public watermarked preview" }));
  await waitFor(() => expect(mock.protect).toHaveBeenCalledWith("new-work", true, expect.any(Function)));
  await waitFor(() => expect(screen.queryByRole("button", { name: "Prepare a public watermarked preview" })).not.toBeInTheDocument());
 });
});
