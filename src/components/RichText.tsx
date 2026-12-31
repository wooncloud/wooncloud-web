/** **굵게** 만 알아듣는 글 */
export default function RichText({ children }: { children: string }) {
  return children.split("**").map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}
