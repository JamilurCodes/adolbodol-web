import { PaymentHistory } from "@/components/dashboard/payment-history";

export const metadata = { title: "Payment history" };

export default function UserPaymentsPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-black uppercase tracking-[0.18em] text-brand">Your receipts</p>
        <h1 className="mt-2 text-3xl font-black">Payment history</h1>
        <p className="mt-2 text-sm text-muted-foreground">Review every payment attempt linked to your orders, including transaction IDs and payment methods.</p>
      </header>
      <PaymentHistory
        title="Your payments"
        description="Payment records are created and verified by the server for each checkout attempt."
        endpoint="/api/payments/mine"
        context="buyer"
      />
    </div>
  );
}
