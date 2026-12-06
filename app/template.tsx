/**
 * Page entrance: a soft CSS fade that starts at first paint, so the page is
 * never blank while JavaScript loads. Opacity only, and `backwards` fill so no
 * lingering stacking context is left behind once it finishes.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-[pageIn_0.9s_var(--ease-luxe)_backwards]">{children}</div>;
}
