import { Download } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { downloadPath, type AppInfo } from "@/lib/data/apps";

/** 내놓은 앱에는 내려받기 단추를, 아직인 앱에는 준비 중 표시를 놓는다 */
export default function AppAction({
  app,
  variant,
}: {
  app: AppInfo;
  variant?: ButtonProps["variant"];
}) {
  if (app.status === "released")
    return (
      <Button asChild size="lg" variant={variant}>
        <a href={downloadPath(app.slug)}>
          <Download aria-hidden="true" />
          {app.name} 내려받기
        </a>
      </Button>
    );

  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-current px-3 py-1 text-sm">
      준비 중
    </span>
  );
}
