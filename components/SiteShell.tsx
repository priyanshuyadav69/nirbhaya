import { BottomNav } from "@/components/BottomNav";
import { Navbar } from "@/components/Navbar";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="min-h-dvh pb-24 md:pb-0">{children}</main>
      <BottomNav />
    </>
  );
}
