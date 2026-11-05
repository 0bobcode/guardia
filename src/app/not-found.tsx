import { Logo } from "@/components/Logo";
import { Button } from "@/components/Button";

export default function NotFound() {
  return (
    <div className="marketing-hero flex-1 min-h-screen flex flex-col items-center justify-center px-6 text-center text-white">
      <Logo size={44} className="mb-6" />
      <p className="text-sm font-semibold text-brand-teal uppercase tracking-wide mb-3">404</p>
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">That page doesn&apos;t exist.</h1>
      <p className="text-base text-slate-300 max-w-md mb-8">
        The link might be out of date, or the page may have moved. Let&apos;s get you back somewhere useful.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Button href="/" variant="primary">
          Back to guardia.ai
        </Button>
        <Button href="/login" variant="ghost">
          Sign in
        </Button>
      </div>
    </div>
  );
}
