// The foundation's published details, used on receipts and receipt emails.
export const FOUNDATION = {
  legal_name: "Stichting Global Artist Registry Foundation",
  short_name: "Global Artist Registry Foundation",
  address_line_1: Deno.env.get("FOUNDATION_ADDRESS_1") ?? "Jan Pieterszoon Coenstraat 7",
  address_line_2: Deno.env.get("FOUNDATION_ADDRESS_2") ?? "2595 WP 's-Gravenhage",
  country: Deno.env.get("FOUNDATION_COUNTRY") ?? "The Netherlands",
  kvk: Deno.env.get("FOUNDATION_KVK") ?? "42024490",
  rsin: Deno.env.get("FOUNDATION_RSIN") ?? "869351412",
  iban: Deno.env.get("FOUNDATION_IBAN") ?? "NL93 ABNA 0156 3793 76",
  bic: Deno.env.get("FOUNDATION_BIC") ?? "ABNANL2A",
  signatory_name: Deno.env.get("FOUNDATION_SIGNATORY_NAME") ?? "Ingvar Straume",
  signatory_role: Deno.env.get("FOUNDATION_SIGNATORY_ROLE") ?? "Secretary and Treasurer",
  email: Deno.env.get("FOUNDATION_EMAIL") ?? "contact@globalartistregistry.org",
  website: "globalartistregistry.org",
};
