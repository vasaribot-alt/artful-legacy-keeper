// Plain-language wording for a storage plan or recurring gift, and rules for counting gifts.

export interface PlanState {
  status: string;
  cancel_at_period_end: boolean;
  current_period_end: string | null;
}

export const RUNNING_STATUSES = ["active", "trialing", "past_due"];

export function isRunning(p: Pick<PlanState, "status"> | null | undefined): boolean {
  return !!p && RUNNING_STATUSES.includes(p.status);
}

const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null);

/** What an artist reads about their storage plan. `pendingName` is a smaller plan waiting to start. */
export function storagePlanMessage(p: PlanState, planName: string, pendingName?: string | null): string {
  const end = day(p.current_period_end);
  if (!isRunning(p)) return "Your paid plan has ended. You are on the Free plan and your files are kept.";
  if (p.status === "past_due") {
    return `Your last payment for ${planName} did not go through. The payment is being tried again; please check your card. If it keeps failing, your storage returns to Free and your files are kept.`;
  }
  if (p.cancel_at_period_end) {
    return `You have stopped ${planName}. You keep it until ${end ?? "the end of the paid month"}, then your storage returns to Free. Your files are kept.`;
  }
  if (pendingName) return `${planName} runs until ${end ?? "the end of the paid month"}; then ${pendingName} starts.`;
  return `${planName} is running.${end ? ` Next payment on ${end}.` : ""}`;
}

/** What a donor reads about a recurring gift. */
export function giftMessage(p: PlanState): string {
  const end = day(p.current_period_end);
  if (p.status === "past_due") return "The last payment did not go through and is being tried again.";
  if (!isRunning(p)) return "This gift has ended.";
  if (p.cancel_at_period_end) return `Stopped. No further payments will be taken${end ? ` after ${end}` : ""}.`;
  return end ? `Running. Next gift on ${end}.` : "Running.";
}

/** Only real, received gifts count towards the money raised; test gifts never do. */
export function countsAsRaised(d: { status: string; environment?: string | null }): boolean {
  return d.status === "completed" && d.environment === "live";
}

export const GIFT_LABEL: Record<string, string> = {
  one_off: "One-off gift",
  monthly: "Monthly gift",
  annual: "Annual gift",
  collector_access: "Annual collector gift",
};
