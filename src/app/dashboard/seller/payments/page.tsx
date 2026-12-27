import { PaymentHistory } from "@/components/dashboard/payment-history";

export const metadata = { title: "Payment history" };

export default function SellerPaymentsPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-black uppercase tracking-[0.18em] text-brand">Seller receipts</p>
        <h1 className="mt-2 text-3xl font-black">Payment history</h1>
        <p className="mt-2 text-sm text-muted-foreground">Payments received for orders on your listings. Records are scoped to your seller account by the API.</p>
      </header>
      <PaymentHistory
        title="Payments for your sales"
        description="Only payments belonging to orders addressed to your seller account are returned."
        endpoint="/api/payments/seller"
        context="seller"
      />
    </div>
  );
}
