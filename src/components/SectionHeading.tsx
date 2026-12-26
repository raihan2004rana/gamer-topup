import React from "react";

export function SectionHeading({
  title,
  id,
}: {
  title: string;
  id?: string;
}) {
  return (
    <div className="mt-6 mb-3 flex items-center gap-3">
      <div className="flex shrink-0 items-center gap-2">
        <span className="h-5 w-1 rounded-full bg-[#0000ff]" />
        <h2
          id={id}
          className="text-[18.4px] leading-[27.6px] font-extrabold tracking-tight text-[#071c35]"
        >
          {title}
        </h2>
      </div>
      <div className="hidden h-px flex-1 bg-[#e2e8f0] sm:block" />
    </div>
  );
}
