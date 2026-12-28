import { PaymentStatus } from "@/components/payment/payment-status";
import { getDashboardSession } from "@/lib/dashboard";

export const metadata = { title: "Verify payment" };

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; order_id?: string }>;
}) {
  const { session_id: sessionId, order_id: orderId } = await searchParams;
  const query = new URLSearchParams();
  if (sessionId) query.set("session_id", sessionId);
  if (orderId) query.set("order_id", orderId);
  const queryString = query.toString();
  await getDashboardSession(`/payment/success${queryString ? `?${queryString}` : ""}`);
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-5 py-12 sm:px-8 lg:py-16">
      <div className="w-full">
        <p className="mb-4 text-center text-xs font-black uppercase tracking-widest text-brand">Secure checkout</p>
        <PaymentStatus sessionId={sessionId} orderId={orderId} />
      </div>
    </main>
  );
}
