"use client";

import { designs, isDesign } from "@/lib/gavebevis/design";
import { setProof, useCartState } from "@/lib/cart/client";

export function GavebevisChoice() {
  const { proof, pending } = useCartState();
  return (
    <div
      style={{ fontSize: "0.94rem", lineHeight: 1.4, paddingBlock: "0.4rem" }}
    >
      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          cursor: "pointer",
          minHeight: 40,
        }}
      >
        <input
          type="checkbox"
          checked={!!proof}
          disabled={pending}
          style={{ width: 20, height: 20, accentColor: "#e35205" }}
          onChange={(e) => setProof(e.target.checked ? "smaragd" : undefined)}
        />
        Send meg gratis gavebevis på e-post (A4)
      </label>
      {proof && (
        <>
          <p>
            Etter betaling får du en PDF for TechDown™ på e-postadressen du
            oppgir i kassen. Skriv ut og fyll inn navn for hånd.
          </p>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginTop: 8,
            }}
          >
            Motiv
            <select
              disabled={pending}
              value={proof}
              style={{
                background: "#f9eee0",
                color: "#032824",
                padding: 8,
                borderRadius: 8,
              }}
              onChange={(e) => {
                if (isDesign(e.target.value)) setProof(e.target.value);
              }}
            >
              {Object.entries(designs).map(([key, [name]]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
            <span
              aria-hidden
              style={{
                width: 64,
                height: 50,
                borderRadius: 6,
                background: `url(/images/gavebevis/gavebevis-${proof}.png) center / cover`,
              }}
            />
          </label>
        </>
      )}
    </div>
  );
}

export function WithoutProof({
  children,
  enabled,
}: {
  children: React.ReactNode;
  enabled: boolean;
}) {
  return useCartState().proof && enabled ? null : children;
}
