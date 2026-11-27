import { Logo } from "@/shared/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-canvas flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 py-6 sm:px-8 xl:px-12 xl:py-12">
        <Logo href="/login" />
        {/* Figma shows a language chip; only English is supported by the product, so it's informational. */}
        <span className="rounded-2xl border border-[#848484] px-2.5 py-2.5 text-[13px] leading-[19px] text-[#383838]">English</span>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pt-2 pb-12 sm:px-6 xl:items-center xl:pb-24">{children}</main>
    </div>
  );
}
