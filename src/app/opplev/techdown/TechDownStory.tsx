"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Menu,
  X,
} from "lucide-react";
import { TECH_DOWN_PUBLIC_SIZE_DEFINITIONS as sizes } from "@/lib/products/techDownSizes";
import { Lengths } from "./Lengths";
import { Sound } from "./Sound";
import s from "./story.module.css";

const sections = [
  ["oversikt", "Oversikt"],
  ["funksjoner", "Funksjoner"],
  ["detaljer", "Detaljer"],
  ["storrelser", "Størrelser"],
];
const details = [
  {
    photo: "/videos/techdown-detaljer.jpg",
    title: "Luft mellom lagene.",
    text: "De myke kamrene holder det syntetiske dunfyllet på plass. Luft mellom fibrene isolerer når du sitter stille.",
    alt: "Nærbilde av de vatterte kamrene i Havdyp",
  },
  {
    photo: "/UtekosTechDown_1440x1800_9.webp",
    title: "Luft der du vil.",
    text: "De to YKK®-glidelåsene lar deg slippe inn luft uten å åpne hele fronten. På innsiden kan du justere lengden.",
    alt: "Oransje glidelåshempe på TechDown",
  },
  {
    photo: "/TechDown_7_1000x1500.webp",
    title: "Lunt rundt ansiktet.",
    text: "Trekk opp den isolerte hetten når det blåser opp. Med snoren justerer du hvor tett den sitter.",
    alt: "Den isolerte hetten med oransje snor",
  },
  {
    photo: "/TechDown_1_1000x1500.webp",
    title: "Helt ut til hendene.",
    text: "Trekk den elastiske mansjetten over hånden. Den myke overgangen mellom hånd og erme holder trekken ute.",
    alt: "TechDown i bruk med mansjetten trukket over hånden",
  },
];
const product = "/produkter/utekos-techdown";

function Details() {
  const [index, select] = useState(0);
  const start = useRef<number | null>(null);
  const detail = details[index];
  function step(by: number) {
    select((i) => (i + by + details.length) % details.length);
  }
  return (
    <section
      id="detaljer"
      className={s.details}
      aria-label="Detaljer"
      aria-roledescription="Bildekarusell"
      onTouchStart={(e) => {
        start.current = e.touches.length === 1 ? e.touches[0].clientX : null;
      }}
      onTouchEnd={(e) => {
        if (start.current === null) return;
        const delta = e.changedTouches[0].clientX - start.current;
        if (Math.abs(delta) > 65) step(delta < 0 ? 1 : -1);
        start.current = null;
      }}
    >
      <div className={s.shots}>
        {details.map((item, i) => (
          // Original web-optimized photos are layered to crossfade between responsive crops.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={item.photo}
            src={item.photo}
            alt={item.alt}
            loading="lazy"
            aria-hidden={index !== i}
          />
        ))}
      </div>
      <div className={s.detailText}>
        <div aria-live="polite" aria-atomic="true">
          <h2>{detail.title}</h2>
          <p>{detail.text}</p>
        </div>
        <div className={s.steps}>
          <button
            className={s.circle}
            aria-label="Forrige detalj"
            onClick={() => step(-1)}
          >
            <ArrowLeft />
          </button>
          <span>
            0{index + 1} <span>/</span> 0{details.length}
          </span>
          <button
            className={s.circle}
            aria-label="Neste detalj"
            onClick={() => step(1)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}

function Purchase() {
  const [choice, choose] = useState<number | null>(null);
  const selected = choice === null ? null : sizes[choice];
  const href = selected
    ? product + "?farge=havdyp&storrelse=" + selected.id
    : product;
  return (
    <section className={s.buy} id="storrelser" aria-label="Størrelser og kjøp">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={s.buyPhoto}
        loading="lazy"
        src="/images/promise/to-kvinner-med-utekos-techdown-ved-nipedalen-i-bergen.webp"
        alt="To kvinner holder varmen i TechDown ved vannet i Nipedalen"
      />
      <div className={s.order}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.brand} src="/WordmarkWhite.svg" alt="Utekos" />
        <h2>
          TechDown<sup>™</sup>
        </h2>
        <p className={s.price}>1 990 kr</p>
        <div className={s.swatch}>
          Farge <span>Havdyp</span>
        </div>
        <div className={s.sizes} role="group" aria-label="Størrelse">
          <h3>Størrelse</h3>
          <div>
            {sizes.map((item, i) => (
              <button
                key={item.id}
                aria-pressed={choice === i}
                onClick={() => choose(i)}
              >
                {item.size}
                <small>{item.sizeCode}</small>
              </button>
            ))}
          </div>
          <p aria-live="polite">
            {selected ? (
              <>
                Anbefalt høyde {selected.heightGuide}.<br />
                Rygglengde {selected.measurements.length} · Brystbredde{" "}
                {selected.measurements.chest}
              </>
            ) : (
              "Velg størrelse for å se anbefalt høyde og plaggmål."
            )}
          </p>
        </div>
        <a className={s.cta} href={href}>
          Velg i nettbutikken <ArrowUpRight />
        </a>
      </div>
    </section>
  );
}

export function TechDownStory() {
  const [menu, open] = useState(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const hero = el.querySelector("section")!;
    let frame = 0;
    function draw() {
      frame = 0;
      const { height, top } = hero.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, -top / height));
      el.style.setProperty("--travel", motion.matches ? "0" : p.toFixed(4));
      el.dataset.scrolled = String(p > 0.07);
    }
    const update = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", update, { passive: true });
    motion.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", update);
      motion.removeEventListener("change", update);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <main
      className={s.story}
      ref={root}
      onKeyDown={(e) => {
        if (e.key === "Escape") open(false);
      }}
    >
      <nav className={s.bar} aria-label="TechDown" data-open={menu}>
        <a href="#oversikt" onClick={() => open(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/WordmarkWhite.svg" width="122" height="30" alt="Utekos" />
        </a>
        <div className={s.links} id="techdown-lenker">
          {sections.map(([id, label]) => (
            <a key={id} href={"#" + id} onClick={() => open(false)}>
              {label}
            </a>
          ))}
        </div>
        <a className={s.cta} href="#storrelser" onClick={() => open(false)}>
          Kjøp <ArrowUpRight />
        </a>
        <button
          aria-expanded={menu}
          aria-controls="techdown-lenker"
          className={s.menu}
          onClick={() => open(!menu)}
          aria-label={menu ? "Lukk meny" : "Åpne meny"}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </nav>
      <section className={s.hero} id="oversikt" aria-label="Oversikt">
        <div className={s.fjord} />
        <h1>
          TechDown<sup>™</sup>
        </h1>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={s.person}
          fetchPriority="high"
          src="/images/frontpage/juster-hero-desktop.webp"
          alt="Kvinne i Utekos TechDown med hetten oppe"
        />
        <div className={s.prompt}>
          <div>
            <p>Varmen du tar med deg.</p>
            <a href="#funksjoner">
              <span className={s.circle}>
                <ArrowDown />
              </span>
              Utforsk
            </a>
          </div>
          <Sound />
        </div>
      </section>
      <Lengths />
      <Details />
      <Purchase />
    </main>
  );
}
