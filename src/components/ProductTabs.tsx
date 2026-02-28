"use client";

import { useMemo, useState } from "react";

type ProductTabsProps = {
  description: string;
  shippingInfo?: string;
};

type TabKey = "Description" | "Shipping Information" | "Reviews";

const tabs: TabKey[] = ["Description", "Shipping Information", "Reviews"];

const renderRichText = (value?: string) => {
  if (!value) {
    return <p className="text-sm text-slate-500">No content available.</p>;
  }

  const lines = value.split(/\r?\n/).map((line) => line.trim());
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (key: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={key} className="list-disc space-y-1 pl-5 text-sm text-slate-600">
        {listItems.map((item, index) => (
          <li key={`${key}-${index}`}>{item}</li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((line, index) => {
    if (!line) {
      flushList(`list-${index}`);
      return;
    }
    if (line.startsWith("- ") || line.startsWith("* ") || line.startsWith("• ")) {
      listItems.push(line.replace(/^[-•*]\s+/, ""));
      return;
    }
    flushList(`list-${index}`);
    blocks.push(
      <p key={`p-${index}`} className="text-sm text-slate-600">
        {line}
      </p>
    );
  });

  flushList("list-end");

  return <div className="space-y-3">{blocks}</div>;
};

export default function ProductTabs({ description, shippingInfo }: ProductTabsProps) {
  const [active, setActive] = useState<TabKey>("Description");

  const content = useMemo(() => {
    switch (active) {
      case "Shipping Information":
        return renderRichText(shippingInfo);
      case "Reviews":
        return <p className="text-sm text-slate-500">No reviews yet.</p>;
      default:
        return renderRichText(description);
    }
  }, [active, description, shippingInfo]);

  return (
    <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center gap-6 border-b border-slate-100 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActive(tab)}
            className={`text-sm font-semibold transition ${
              active === tab
                ? "border-b-2 border-primary pb-2 text-slate-900"
                : "pb-2 text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="pt-5">{content}</div>
    </div>
  );
}
