/** Gray shimmering shapes shown while data loads */
export default function Skeleton() {
  return (
    <div role="status" aria-label="Loading" className="grid gap-4">
      <div className="bone h-11 w-48" />
      <div className="bone h-36" />
      <div className="bone h-36" />
      {[0, 1, 2].map((i) => <div key={i} className="bone h-16" />)}
    </div>
  );
}
