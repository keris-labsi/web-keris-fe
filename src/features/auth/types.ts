export type RoleId = "analyst-pm" | "customer-service" | "admin-data";

export type RoleOption = {
  id: RoleId;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  role: "user" | "admin";
};
