import Image from "next/image";

export default function Loading() {
  return (
    <div className="flex w-full items-center justify-center py-20">
      <Image
        src="/assets/icons/loader-brand.svg"
        alt="Loading"
        width={48}
        height={48}
        className="animate-spin"
      />
    </div>
  );
}
