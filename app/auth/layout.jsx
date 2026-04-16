export default function AuthLayout({ children }) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-zinc-50 text-zinc-900">
      <div className="relative z-10">{children}</div>
    </div>
  );
}
