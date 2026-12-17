"use client";

import type { HTMLInputAutoCompleteAttribute } from "react";

type AuthFieldProps = {
  id: string;
  label: string;
  type?: "text" | "email" | "password";
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete?: HTMLInputAutoCompleteAttribute;
};

export function AuthField({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
}: AuthFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="text-[14px] font-medium leading-[20px] text-[#1F2429]"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="h-[42px] w-full rounded-[12px] border border-[#D6DEE8] bg-white px-[13px] text-[14px] leading-[1.45] text-[#1F2429] placeholder:text-[#4B5C71] outline-none transition-colors focus:border-[#006F99]"
      />
    </div>
  );
}
