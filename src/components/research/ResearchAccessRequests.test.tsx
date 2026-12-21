import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const mock = vi.hoisted(() => ({ rpc: vi.fn(), rows: [] as Record<string, unknown>[] }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: mock.rpc } }));
import { ResearchAccessRequests } from "./ResearchAccessRequests";
const row = (status: string) => ({ request_id: `r-${status}`, institution_name: "Barcelona Academy of Art", institution_city: "Barcelona", institution_country: "Spain", requester_name: "Ana Pons", requester_email: "ana@example.org", purpose: "Thesis on window paintings", status });
const show = (hide = false) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><ResearchAccessRequests hideWhenEmpty={hide} /></QueryClientProvider>);
beforeEach(() => { mock.rows = []; mock.rpc.mockReset().mockImplementation((name: string) => Promise.resolve({ data: name === "list_my_research_requests" ? mock.rows : null, error: null })); });

describe("artist decides university research access", () => {
  it("approves nothing until the artist presses approve", async () => {
    mock.rows = [row("pending")];
    show();
    const approve = await screen.findByRole("button", { name: "Approve access" });
    expect(screen.getByText(/Thesis on window paintings/)).toBeInTheDocument();
    expect(mock.rpc).not.toHaveBeenCalledWith("decide_research_access", expect.anything());
    fireEvent.click(approve);
    await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("decide_research_access", { _request_id: "r-pending", _approve: true }));
  });
  it("lets the artist decline a request", async () => {
    mock.rows = [row("pending")];
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Decline" }));
    await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("decide_research_access", { _request_id: "r-pending", _approve: false }));
  });
  it("lets the artist withdraw access already given", async () => {
    mock.rows = [row("approved")];
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Withdraw access" }));
    await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("revoke_research_access", { _request_id: "r-approved" }));
    expect(screen.queryByRole("button", { name: "Approve access" })).not.toBeInTheDocument();
  });
  it("stays out of the way on the catalogue page when nothing awaits a decision", async () => {
    mock.rows = [row("approved")];
    const { container } = show(true);
    await waitFor(() => expect(mock.rpc).toHaveBeenCalledWith("list_my_research_requests"));
    expect(container).toBeEmptyDOMElement();
  });
});
