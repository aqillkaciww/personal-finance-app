type Props = {
  label: string;
  hint: string;
  children: React.ReactNode;
};

export function Field({ label, hint, children }: Props) {
  return (
    <label className="block space-y-1">
      <span className="font-medium">{label}</span>
      {children}
      <span className="block text-sm text-gray-500">{hint}</span>
    </label>
  );
}