import type { ComponentProps } from "react";

const tones = {
  plain: "border border-current/20 hover:bg-current/5",
  primary: "bg-indigo-600 text-white hover:bg-indigo-500",
  answer: "bg-green-600 text-white hover:bg-green-500",
  end: "bg-red-600 text-white hover:bg-red-500",
};

export function Button({
  tone = "plain",
  className = "",
  ...props
}: ComponentProps<"button"> & { tone?: keyof typeof tones }) {
  return (
    <button
      type="button"
      className={`w-full rounded-2xl px-5 py-4 text-lg font-medium disabled:opacity-50 ${tones[tone]} ${className}`}
      {...props}
    />
  );
}

/** Hindi first, small English underneath for judges. */
export function Both({ hi, en }: { hi: string; en: string }) {
  return (
    <span className="block">
      <span lang="hi" className="block">
        {hi}
      </span>
      <span className="block text-sm font-normal opacity-70">{en}</span>
    </span>
  );
}
