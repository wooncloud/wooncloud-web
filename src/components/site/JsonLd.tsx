export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // 값에 </script> 가 섞여도 스크립트가 끊기지 않게 한다
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
