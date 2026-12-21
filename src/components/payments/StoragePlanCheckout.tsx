import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { getStripe } from "@/lib/payments";

/** Payment form for a storage plan; the client secret comes from the create-checkout function. */
export function StoragePlanCheckout({ clientSecret }: { clientSecret: string }) {
  return (
    <div className="w-full">
      <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret: async () => clientSecret }}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
