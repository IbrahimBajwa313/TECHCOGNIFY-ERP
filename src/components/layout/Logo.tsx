import Image from "next/image";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  height?: number;
};

export function Logo({ className, height = 40 }: LogoProps) {
  return (
    <Image
      src="/logo.png"
      alt="TechCognify"
      width={Math.round(height * 2.5)}
      height={height}
      className={cn("w-auto object-contain", className)}
      style={{ height }}
      priority
    />
  );
}
