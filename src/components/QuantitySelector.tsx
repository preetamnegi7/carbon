"use client";

type QuantitySelectorProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
};

export default function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
}: QuantitySelectorProps) {
  const handleDecrease = () => onChange(Math.max(min, value - 1));
  const handleIncrease = () => onChange(Math.min(max, value + 1));

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-slate-700">Quantity</span>
      <div className="flex items-center overflow-hidden rounded-full border border-slate-200 bg-white shadow-sm">
        <button
          type="button"
          onClick={handleDecrease}
          className="flex h-10 w-10 items-center justify-center text-lg text-slate-700"
          aria-label="Decrease quantity"
        >
          -
        </button>
        <div className="min-w-[44px] text-center text-sm font-semibold text-slate-900">
          {value}
        </div>
        <button
          type="button"
          onClick={handleIncrease}
          className="flex h-10 w-10 items-center justify-center text-lg text-slate-700"
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
    </div>
  );
}
