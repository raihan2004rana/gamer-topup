import React from "react";

export function PaymentLogo({
  method,
  className = "h-8 w-auto",
}: {
  method: "BKASH" | "NAGAD" | "ROCKET" | "WALLET";
  className?: string;
}) {
  const src =
    method === "BKASH"
      ? "/images/payments/bkash.svg"
      : method === "NAGAD"
      ? "/images/payments/nagad.svg"
      : method === "ROCKET"
      ? "/images/payments/rocket.svg"
      : "/images/payments/gt-wallet.svg";

  const alt =
    method === "BKASH"
      ? "bKash"
      : method === "NAGAD"
      ? "Nagad"
      : method === "ROCKET"
      ? "Rocket"
      : "GT Wallet";

  return (
    <img
      src={src}
      alt={alt}
      className={`rounded-md shadow-sm select-none ${className}`}
    />
  );
}
