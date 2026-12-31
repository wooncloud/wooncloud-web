"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  checkInquiry,
  GENERAL,
  inquiryApps,
  inquiryKinds,
  limits,
  TRAP_FIELD,
  type InquiryField,
  type Prefill,
} from "@/lib/support";

interface Problem {
  field?: InquiryField;
  error: string;
}

export default function SupportForm({ prefill }: { prefill: Prefill }) {
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const [app, setApp] = useState(prefill.app);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  // 버전과 OS 는 문의를 연 그 앱의 것이다. 다른 앱을 고르면 보내지 않는다
  const fromApp = app !== "" && app === prefill.app;
  const aboutApp = app !== "" && app !== GENERAL;
  const os = fromApp && aboutApp ? prefill.os : "";

  useEffect(() => {
    if (sentTo) doneRef.current?.focus();
  }, [sentTo]);

  const showProblem = (next: Problem) => {
    setProblem(next);
    if (next.field)
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${next.field}"]`)
        ?.focus();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;

    const values = Object.fromEntries(new FormData(event.currentTarget));
    const checked = checkInquiry(values);
    if (!checked.ok) return showProblem(checked);

    setSending(true);
    setProblem(null);
    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (response.ok) return setSentTo(checked.value.email);
      const body = (await response.json().catch(() => null)) as Problem | null;
      showProblem(
        body?.error
          ? body
          : { error: "문의를 보내지 못했습니다. 잠시 뒤에 다시 보내 주세요." },
      );
    } catch {
      showProblem({
        error: "문의를 보내지 못했습니다. 인터넷 연결을 확인해 주세요.",
      });
    } finally {
      setSending(false);
    }
  };

  if (sentTo)
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        className="mt-10 rounded-xl bg-muted p-6 focus:outline-none"
      >
        <h2 className="text-xl font-bold">문의를 받았습니다</h2>
        <p className="mt-2 leading-relaxed text-muted-foreground">
          답은 <span className="break-all text-foreground">{sentTo}</span>{" "}
          주소로 드립니다.
        </p>
        <Button
          variant="outline"
          className="mt-5"
          onClick={() => setSentTo(null)}
        >
          하나 더 보내기
        </Button>
      </div>
    );

  const invalid = (field: InquiryField) =>
    problem?.field === field
      ? { "aria-invalid": true, "aria-describedby": "support-problem" }
      : {};

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="mt-10 space-y-6"
    >
      <div className="space-y-2">
        <Label htmlFor="support-app">어떤 앱인가요?</Label>
        <div className="relative">
          <select
            id="support-app"
            name="app"
            value={app}
            onChange={(event) => setApp(event.target.value)}
            className="block h-11 w-full appearance-none rounded-md border border-input bg-background pl-3 pr-10 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            {...invalid("app")}
          >
            <option value="" disabled>
              골라 주세요
            </option>
            {inquiryApps.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
      </div>

      {aboutApp && (
        <div className="space-y-2">
          <Label htmlFor="support-version">앱 버전 (몰라도 됩니다)</Label>
          <Input
            key={app}
            id="support-version"
            name="version"
            defaultValue={fromApp ? prefill.version : ""}
            maxLength={limits.version}
            placeholder="0.1.0"
            autoComplete="off"
            className="h-11 md:text-base"
            {...invalid("version")}
          />
          {os && (
            <p className="text-sm text-muted-foreground">
              쓰고 계신 {os} 정보도 함께 보냅니다.
            </p>
          )}
        </div>
      )}
      <fieldset>
        <legend className="text-sm font-medium leading-none">종류</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {inquiryKinds.map(({ id, label }, index) => (
            <label
              key={id}
              className="flex h-11 cursor-pointer items-center justify-center rounded-md border border-input text-sm font-medium transition-colors hover:bg-accent has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2"
            >
              <input
                type="radio"
                name="kind"
                value={id}
                defaultChecked={index === 0}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="support-name">이름</Label>
          <Input
            id="support-name"
            name="name"
            maxLength={limits.name}
            autoComplete="name"
            className="h-11 md:text-base"
            {...invalid("name")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="support-email">답을 받을 이메일</Label>
          <Input
            id="support-email"
            name="email"
            type="email"
            maxLength={limits.email}
            autoComplete="email"
            className="h-11 md:text-base"
            {...invalid("email")}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="support-message">내용</Label>
        <Textarea
          id="support-message"
          name="message"
          rows={8}
          maxLength={limits.message}
          className="leading-relaxed md:text-base"
          {...invalid("message")}
        />
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          이 칸은 비워 두세요
          <input name={TRAP_FIELD} tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="space-y-3">
        <input type="hidden" name="os" value={os} />
        {problem && (
          <p
            id="support-problem"
            role="alert"
            className="text-sm font-medium text-destructive"
          >
            {problem.error}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          disabled={sending}
          className="w-full sm:w-auto"
        >
          {sending ? "보내는 중" : "문의 보내기"}
        </Button>
        <p className="text-sm leading-relaxed text-muted-foreground">
          이름, 이메일, 내용과 앱 버전, OS 정보를 저장합니다. 답을 드리고 앱을
          고치는 데만 씁니다.
        </p>
      </div>
    </form>
  );
}
