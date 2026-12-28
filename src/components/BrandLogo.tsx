import Image from "next/image";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = "w-11 h-11" }: BrandLogoProps) {
  return (
    <Image
      src="/logo.png"
      alt="Shree Imaging Centre Logo"
      width={64}
      height={64}
      priority
      className={`object-contain ${className}`}
    />
  );
}