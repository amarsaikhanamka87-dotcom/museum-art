import Image from 'next/image';

/** Static entrance for devices without WebGL: one lit work on a dark wall. */
export function HomeFallback() {
  return (
    <div className="absolute inset-0 flex items-start justify-center pt-[14vh]" style={{ background: 'radial-gradient(ellipse 50% 45% at 50% 30%, #4d3e2e 0%, #231d17 55%, #0d0c0a 100%)' }}>
      <span className="relative block aspect-[1024/767] w-[min(80vw,62vh)] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ring-[8px] ring-[#a8854c]">
        <Image src="/art/one-day.jpg" alt="Б. Шарав, «Монголын нэг өдөр»" fill priority sizes="60vw" className="object-cover" />
      </span>
    </div>
  );
}
