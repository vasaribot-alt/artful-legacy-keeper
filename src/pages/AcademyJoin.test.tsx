import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

const mock = vi.hoisted(() => ({ rpc: vi.fn(), signOut: vi.fn(), select: vi.fn(), eq: vi.fn(), single: vi.fn(), session: null as any }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  auth: {
    getSession: () => Promise.resolve({ data: { session: mock.session } }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }),
    signOut: mock.signOut,
  },
  rpc: mock.rpc,
  from: () => ({ select: mock.select }),
} }));
import AcademyJoin from "./AcademyJoin";
const show = () => render(<HelmetProvider><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={["/academy/test-code"]}><Routes><Route path="/academy/:code" element={<AcademyJoin />} /></Routes></MemoryRouter></QueryClientProvider></HelmetProvider>);

beforeEach(() => {
  vi.clearAllMocks();
  mock.session = { user: { id: "signed-in-artist", email: "artist@example.org" } };
  mock.rpc.mockResolvedValue({ data: [{ name: "Test University" }], error: null });
  mock.select.mockReturnValue({ eq: mock.eq });
  mock.eq.mockReturnValue({ single: mock.single });
  mock.single.mockResolvedValue({ data: { full_name: "Test Artist" }, error: null });
  mock.signOut.mockResolvedValue({ error: null });
});

describe("academy joining account", () => {
  it("shows the authenticated profile before joining and keeps name sharing off until chosen", async () => {
    show();
    expect(await screen.findByText("Test Artist")).toBeInTheDocument();
    expect(mock.eq).toHaveBeenCalledWith("user_id", "signed-in-artist");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(mock.rpc).not.toHaveBeenCalledWith("join_academy", expect.anything());
    fireEvent.click(screen.getByRole("button", { name: "Join Test University's list" }));
    await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("join_academy", { _code: "test-code", _share_name: false }));
  });
  it("allows signing out without adding the wrong account to the student list", async () => {
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Sign out to use another account" }));
    expect(await screen.findByRole("link", { name: "Register as an artist" })).toBeInTheDocument();
    expect(mock.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(mock.rpc).not.toHaveBeenCalledWith("join_academy", expect.anything());
  });
  it("blocks joining when the account profile cannot be confirmed", async () => {
    mock.single.mockResolvedValue({ data: null, error: new Error("Unavailable") });
    show();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not confirm your account name");
    expect(screen.getByRole("button", { name: "Join Test University's list" })).toBeDisabled();
  });
});