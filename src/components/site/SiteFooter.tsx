import { links } from "@/lib/data/links";

export default function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-5xl px-4 pb-10 pt-16 text-sm text-muted-foreground sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t pt-6">
        <p>운구름 (wooncloud)</p>
        <ul className="-mx-2 flex flex-wrap">
          {links.map((link) => (
            <li key={link.id}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener"
                aria-label={link.ariaLabel}
                className="flex h-11 items-center rounded-md px-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {link.label.replace(/ \(.*\)$/, "")}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
