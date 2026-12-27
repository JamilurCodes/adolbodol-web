import { PaymentHistory } from "@/components/dashboard/payment-history";

export const metadata = { title: "Transactions" };

export default function AdminTransactionsPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-black uppercase tracking-[0.18em] text-brand">Finance overview</p>
        <h1 className="mt-2 text-3xl font-black">Transactions</h1>
        <p className="mt-2 text-sm text-muted-foreground">Payment records synchronized after server-side payment verification, with buyer, seller and order context.</p>
      </header>
      <PaymentHistory
        title="All payment records"
        description="Transaction ID, order ID, buyer, seller, amount, method, status and created date."
        endpoint="/api/admin/payments"
        context="admin"
      />
    </div>
  );
}
