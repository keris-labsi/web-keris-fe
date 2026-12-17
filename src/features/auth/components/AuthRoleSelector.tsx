"use client";

import type { RoleId } from "../types";
import { AuthRoleIcon, CheckIcon } from "./AuthRoleIcons";

export type AuthRoleItem = {
  id: RoleId;
  title: string;
  subtitle: string;
};

export const AUTH_ROLE_ITEMS: AuthRoleItem[] = [
  {
    id: "analyst-pm",
    title: "Analyst / PM",
    subtitle: "Analisis ulasan",
  },
  {
    id: "customer-service",
    title: "Customer Service",
    subtitle: "Tinjauan layanan",
  },
  {
    id: "admin-data",
    title: "Admin Data",
    subtitle: "Kelola dataset",
  },
];

type AuthRoleSelectorProps = {
  selectedRole: RoleId;
  onSelect: (role: RoleId) => void;
};

export function AuthRoleSelector({
  selectedRole,
  onSelect,
}: AuthRoleSelectorProps) {
  return (
    <div className="flex flex-col gap-[10px]">
      <span className="text-[14px] font-medium leading-[20px] text-[#192334]">
        Pilih peran
      </span>

      <div
        role="radiogroup"
        aria-label="Pilih peran"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {AUTH_ROLE_ITEMS.map((item) => {
          const isSelected = selectedRole === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(item.id)}
              className={`flex cursor-pointer flex-col gap-[10px] rounded-[12px] px-[12px] py-[14px] text-left transition-colors ${
                isSelected
                  ? "border-[1.5px] border-[#006F99] bg-[#DDF1FA]"
                  : "border border-[#D6DEE8] bg-white hover:border-[#006F99]/50"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="flex h-[21px] w-[21px] items-center justify-center">
                  <AuthRoleIcon
                    roleId={item.id}
                    className={`h-[19px] w-[19px] ${
                      isSelected ? "text-[#006F99]" : "text-[#4B5C71]"
                    }`}
                  />
                </span>

                <span
                  className={`flex h-[18px] w-[18px] items-center justify-center rounded-full border-[1.25px] transition-colors ${
                    isSelected
                      ? "border-[#006F99] bg-[#006F99] text-white"
                      : "border-[#4B5C71] bg-white"
                  }`}
                >
                  {isSelected ? <CheckIcon /> : null}
                </span>
              </div>

              <div className="flex flex-col gap-[2px]">
                <span
                  className={`text-[14px] font-medium leading-[20px] ${
                    isSelected ? "text-[#00597D]" : "text-[#192334]"
                  }`}
                >
                  {item.title}
                </span>
                <span
                  className={`text-[12px] font-medium leading-[17px] ${
                    isSelected ? "text-[#00597D]" : "text-[#4B5C71]"
                  }`}
                >
                  {item.subtitle}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
