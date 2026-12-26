import React from "react";
import { cn, formatBDT, ORDER_STATUS_META } from "@/lib/utils";

export interface RecentOrderItem {
  id: string;
  gameTitle: string;
  packageName: string;
  amount: number;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "CANCELLED";
  user: { name: string };
}

function maskName(name: string): string {
  const clean = name.trim();
  if (clean.length <= 3) return `${clean}***`;
  return `${clean.slice(0, 3)}***`;
}

export function RecentOrdersLive({ orders }: { orders: RecentOrderItem[] }) {
  return (
    <section
      className="my-[25px] rounded-[16px] border border-[#e2e8f0] bg-white p-5 shadow-[0_4px_12px_rgba(0,0,0,0.02)]"
      aria-labelledby="recent-orders-heading"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="glowing-dot h-2.5 w-2.5 rounded-full bg-[#0000ff]" />
          <h2
            id="recent-orders-heading"
            className="text-[18px] leading-[27px] font-extrabold text-[#0f172a]"
          >
            Recent Orders
          </h2>
        </div>
        <span className="text-[12px] font-semibold text-[#64748b]">Live</span>
      </div>

      <div className="overflow-hidden rounded-[12px] border border-[#e2e8f0]">
        <div className="flex items-center justify-between border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-2.5 text-[11px] font-bold tracking-wider text-[#64748b] uppercase">
          <span>Customer</span>
          <span>Status</span>
        </div>

        {orders.length === 0 ? (
          <div className="px-4 py-8 text-center text-[13px] text-[#64748b]">
            No recent orders found.
          </div>
        ) : (
          <div className="divide-y divide-[#e2e8f0]">
            {orders.map((order) => {
              const statusMeta = ORDER_STATUS_META[order.status];
              return (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-[#0f172a]">
                      {maskName(order.user.name)}
                    </span>
                    <span className="mx-1.5 text-slate-300">•</span>
                    <span className="text-[#334155]">
                      {order.gameTitle} ({order.packageName})
                    </span>
                    <span className="ml-2 hidden font-semibold text-[#64748b] sm:inline tabular-nums">
                      {formatBDT(order.amount)}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                      order.status === "COMPLETED"
                        ? "bg-emerald-100 text-emerald-700"
                        : order.status === "PROCESSING"
                        ? "bg-[#e6e6ff] text-[#0000ff]"
                        : order.status === "CANCELLED"
                        ? "bg-red-100 text-[#dc2626]"
                        : "bg-amber-100 text-amber-700"
                    )}
                    title={statusMeta.label}
                  >
                    {statusMeta.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
