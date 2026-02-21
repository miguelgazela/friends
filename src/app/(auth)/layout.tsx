export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-amber-50 to-orange-50 px-4">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-amber-900 tracking-tight">
          Friendship CRM
        </h1>
        <p className="text-amber-700 mt-1 text-sm">
          Nurture the relationships that matter
        </p>
      </div>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
