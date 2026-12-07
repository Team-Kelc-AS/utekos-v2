const products = {
  "utekos-dun": { name: "Utekos Dun", formId: "product_waitlist_utekos_dun" },
  "utekos-mikrofiber": { name: "Utekos Mikrofiber", formId: "product_waitlist_utekos_mikrofiber" },
} as const;

export function getWaitlistProduct(handle: unknown) {
  if (handle === "utekos-dun" || handle === "utekos-mikrofiber") {
    return { handle, ...products[handle] };
  }
}

export type WaitlistProduct = NonNullable<ReturnType<typeof getWaitlistProduct>>;
