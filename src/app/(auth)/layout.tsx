import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center space-x-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2E7D32] text-white font-bold text-xl">
              K
            </div>
            <span className="text-2xl font-bold text-[#2E7D32]">Keza</span>
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
