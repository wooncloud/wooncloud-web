interface SectionProps {
  id: string;
  title: string;
  children: React.ReactNode;
}

/** 넓은 화면에서는 제목이 왼쪽에 머물고 내용이 오른쪽에 흐른다 */
export default function Section({ id, title, children }: SectionProps) {
  const headingId = `${id}-heading`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="grid scroll-mt-4 gap-x-12 gap-y-5 border-t py-10 md:py-14 lg:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <h2
        id={headingId}
        className="text-2xl font-extrabold tracking-tight lg:sticky lg:top-8 lg:self-start"
      >
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
