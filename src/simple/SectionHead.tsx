/** Small pill over a big centered title, like the reference template. */
export default function SectionHead({ pill, title }: { pill: string; title: string }) {
  return (
    <div className="text-center">
      <span className="card inline-block !rounded-full px-4 py-1.5 text-sm text-subtle">{pill}</span>
      <h2 className="mt-4 text-4xl font-semibold tracking-tight md:text-[52px] md:leading-[1.1]">{title}</h2>
    </div>
  );
}
