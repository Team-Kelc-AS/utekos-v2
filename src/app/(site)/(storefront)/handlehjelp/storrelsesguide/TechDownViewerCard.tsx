import Image from 'next/image';

export function TechDownViewerCard() {
  const viewer = '/3d/techdown/viser.html';
  const link = 'inline-flex min-h-11 items-center justify-center rounded-full border border-current px-4 py-2 text-sm font-bold no-underline focus-visible:outline-2 focus-visible:outline-offset-4';

  return (
    <section id="techdown-3d" aria-labelledby="techdown-3d-heading" className="my-10 grid scroll-mt-28 overflow-hidden rounded-2xl border border-white/20 bg-[#082421] text-[#f0eee9] sm:grid-cols-[2fr_3fr]">
      <div className="relative min-h-48 sm:min-h-80">
        <Image src="/images/products/techdown_liten_in_hammock_915x1188.webp" alt="To personer i TechDown hviler i en hengekøye i skogen." fill sizes="(max-width: 639px) 92vw, 360px" className="m-0 object-cover object-center" />
      </div>
      <div className="self-center p-5 sm:p-8">
        <h3 id="techdown-3d-heading" className="mt-0 text-2xl font-extrabold">Prøv TechDown™ Liten i 3D</h3>
        <p>Se hvor langt plagget rekker i langform når du sitter i ro, eller prøv kortere rygglengde for mer bevegelsesfrihet på leirplassen.</p>
        <p>Juster fra 80 til 152 cm, målt fra hettesømmen midt bak. Du kan også se hvordan sidesnoren trekker inn livet.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a className={link} href={viewer + '?cm=152'}>Se langform</a>
          <a className={link} href={viewer + '?cm=103'}>Prøv parkas</a>
          <a className={link} href={viewer + '?view=waist'}>Se livssnoren</a>
        </div>
      </div>
    </section>
  );
}
