import Image from "next/image";

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative size-10 shrink-0 overflow-hidden rounded-xl">
        <Image
          src="/logo.webp"
          alt="APATHANY"
          width={40}
          height={40}
          className="h-full w-full object-contain"
          priority
        />
      </div>
      <div className="leading-none">
        <div className="text-lg font-extrabold tracking-[0.18em]">APATHANY</div>
      </div>
    </div>
  );
}

