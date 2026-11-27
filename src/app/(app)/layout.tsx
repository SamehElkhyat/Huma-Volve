import { Suspense } from "react";
import { AppNavbar } from "@/shared/layout/app-navbar";

/** Navbar reads the pathname (runtime data on dynamic routes), so it streams behind a same-size placeholder. */
function NavbarFallback() {
  return <div className="shadow-nav sticky top-0 z-40 h-[72px] bg-white" aria-hidden />;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-canvas min-h-dvh">
      <Suspense fallback={<NavbarFallback />}>
        <AppNavbar />
      </Suspense>
      <main className="mx-auto w-full max-w-[1440px] px-4 pt-6 pb-16 sm:px-6 xl:px-16 xl:pt-8">{children}</main>
    </div>
  );
}
