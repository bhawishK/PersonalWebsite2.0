export const metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function PersonalLayout({ children }) {
  return <div className="min-h-[70vh] border-b-4 border-ink bg-paper-deep bg-dots">{children}</div>;
}
