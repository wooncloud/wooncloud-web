"use client";

import { useEffect, useRef, useState } from "react";
import AppIcon from "@/components/apps/AppIcon";
import Link from "@/components/LangLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getApp, helpPath } from "@/lib/data/apps";
import type { Lang } from "@/lib/i18n";
import {
  checkInquiry,
  GENERAL,
  getInquiryApps,
  getInquiryKinds,
  limits,
  TRAP_FIELD,
  type InquiryField,
  type Prefill,
} from "@/lib/support";

interface Problem {
  field?: InquiryField;
  error: string;
}

const text = {
  ko: {
    lead: "답은 이메일로 드립니다.",
    app: "앱과 게임",
    help: (name: string) => `${name} 도움말 보기`,
    version: "앱 버전 (선택)",
    versionExample: "0.1.0",
    os: (os: string) => `${os} 정보도 함께 보냅니다.`,
    kind: "종류",
    name: "이름",
    email: "이메일",
    message: "내용",
    trap: "이 칸은 비워 두세요",
    send: "보내기",
    sending: "보내는 중",
    privacy:
      "이름, 이메일, 내용, 앱 버전, OS 정보를 저장하고 답변과 앱, 게임 수정에만 씁니다.",
    policy: "개인정보 처리방침",
    failed: "문의를 보내지 못했습니다. 잠시 뒤에 다시 보내 주세요.",
    offline: "문의를 보내지 못했습니다. 인터넷 연결을 확인해 주세요.",
    done: "문의를 받았습니다",
    reply: ["답은 ", " 주소로 드립니다."],
    again: "하나 더 보내기",
  },
  en: {
    lead: "I’ll reply by email.",
    app: "App or game",
    help: (name: string) => `Open ${name} help`,
    version: "App version (optional)",
    versionExample: "0.1.0",
    os: (os: string) => `Your system version (${os}) will be included.`,
    kind: "Type",
    name: "Name",
    email: "Email",
    message: "Message",
    trap: "Leave this field empty",
    send: "Send",
    sending: "Sending",
    privacy:
      "Your name, email, message, app version and system details are stored, and used only to reply and to fix the apps and games.",
    policy: "Privacy",
    failed: "Your message couldn’t be sent. Try again in a little while.",
    offline: "Your message couldn’t be sent. Check your internet connection.",
    done: "Message received",
    reply: ["The reply will go to ", "."],
    again: "Send another",
  },
};

// 고대비 모드에서는 바탕색과 그림자가 사라진다. 그때는 굵은 테두리가 선택을, outline-none 의 투명한 테두리가 초점을 나타낸다
const choiceClass =
  "flex cursor-pointer items-center rounded-md border border-input font-medium transition-colors hover:border-foreground has-[:checked]:border-foreground has-[:checked]:bg-muted has-[:checked]:shadow-[inset_0_0_0_1px_hsl(var(--foreground))] has-[:focus-visible]:outline-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background forced-colors:has-[:checked]:border-[3px]";

const linkClass =
  "rounded-sm text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** 적던 문의. 언어를 바꾸면 폼이 새로 만들어지므로 이 탭의 메모리에 들고 있다가 다시 채운다 */
let draft: Partial<Record<string, string>> = {};

export default function SupportForm({
  lang,
  prefill,
  helped,
}: {
  lang: Lang;
  prefill: Prefill;
  /** 도움말이 있는 앱. 도움말의 글까지 브라우저로 보내지 않으려고 이름만 받는다 */
  helped: string[];
}) {
  const t = text[lang];
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  // 다른 앱의 문의로 새로 들어왔으면 앞서 적던 것을 채우지 않는다
  const saved = prefill.app && prefill.app !== draft.openedFor ? {} : draft;
  const [app, setApp] = useState(saved.app ?? prefill.app);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  // 버전과 OS 는 문의를 연 그 앱의 것이다. 다른 앱을 고르면 보내지 않는다
  const fromApp = app !== "" && app === prefill.app;
  // 브라우저에서 하는 게임은 늘 새 버전이라 버전을 묻지 않는다
  const aboutApp =
    app !== "" && app !== GENERAL && getApp(app)?.status !== "web";
  const os = fromApp && aboutApp ? prefill.os : "";
  const helpName = helped.includes(app) && getApp(app)?.name[lang];

  // 화면이 바뀌면 누른 단추가 사라지므로 초점을 새 화면으로 옮긴다
  const wasSent = useRef(false);
  useEffect(() => {
    if (sentTo) doneRef.current?.focus();
    else if (wasSent.current)
      formRef.current
        ?.querySelector<HTMLElement>('[name="app"]:checked')
        ?.focus();
    wasSent.current = sentTo !== null;
  }, [sentTo]);

  // 오류 글이 칸에 이어진 뒤에 초점을 옮겨야 화면 낭독기가 함께 읽는다
  useEffect(() => {
    if (problem?.field)
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${problem.field}"]`)
        ?.focus();
  }, [problem]);

  const keepDraft = (event: React.FormEvent<HTMLFormElement>) => {
    draft = {
      ...(Object.fromEntries(
        new FormData(event.currentTarget),
      ) as typeof draft),
      openedFor: prefill.app,
    };
    // 앱을 바꾸면 버전 칸이 새로 만들어진다. 앞 앱의 버전을 채우지 않는다
    if ((event.target as HTMLInputElement).name === "app") delete draft.version;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;

    const values = Object.fromEntries(new FormData(event.currentTarget));
    const checked = checkInquiry(values, lang);
    if (!checked.ok) return setProblem(checked);

    setSending(true);
    setProblem(null);
    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, lang }),
      });
      if (response.ok) {
        draft = {};
        return setSentTo(checked.value.email);
      }
      const body = (await response.json().catch(() => null)) as Problem | null;
      setProblem(body?.error ? body : { error: t.failed });
    } catch {
      setProblem({ error: t.offline });
    } finally {
      setSending(false);
    }
  };

  if (sentTo)
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        className="mt-8 border-t pt-8 focus:outline-none"
      >
        <h2 className="text-xl font-bold tracking-tight">{t.done}</h2>
        <p className="mt-1.5 text-muted-foreground">
          {t.reply[0]}
          <span className="break-all font-semibold text-foreground">
            {sentTo}
          </span>
          {t.reply[1]}
        </p>
        <Button
          variant="outline"
          size="lg"
          className="mt-6"
          onClick={() => setSentTo(null)}
        >
          {t.again}
        </Button>
      </div>
    );

  const errorId = (field: InquiryField) => `support-${field}-error`;
  const invalid = (field: InquiryField) =>
    problem?.field === field
      ? { "aria-invalid": true, "aria-describedby": errorId(field) }
      : {};
  /** 고칠 칸 바로 아래에 오류를 놓는다 */
  const fieldError = (field: InquiryField) =>
    problem?.field === field && (
      <p id={errorId(field)} className="font-medium text-destructive">
        {problem.error}
      </p>
    );

  return (
    <>
      <p className="mb-8 mt-1.5 text-muted-foreground md:mb-10">{t.lead}</p>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        onChange={keepDraft}
        noValidate
        className="relative space-y-7"
      >
        <fieldset className="space-y-2">
          <legend className="mb-2 font-semibold leading-snug">{t.app}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {getInquiryApps(lang).map(({ id, label }) => {
              const info = getApp(id);
              return (
                <label
                  key={id}
                  className={`${choiceClass} min-h-14 gap-2.5 px-3 py-2 leading-tight`}
                >
                  <input
                    type="radio"
                    name="app"
                    value={id}
                    checked={app === id}
                    onChange={() => setApp(id)}
                    className="sr-only"
                    {...invalid("app")}
                  />
                  {info && <AppIcon app={info} size={32} className="w-8" />}
                  {label}
                </label>
              );
            })}
          </div>
          {fieldError("app")}
          {helpName && (
            <p>
              <Link href={helpPath(app)} target="_blank" className={linkClass}>
                {t.help(helpName)}
              </Link>
            </p>
          )}
        </fieldset>

        {aboutApp && (
          <div className="space-y-2">
            <Label htmlFor="support-version">{t.version}</Label>
            <Input
              key={app}
              id="support-version"
              name="version"
              defaultValue={saved.version ?? (fromApp ? prefill.version : "")}
              maxLength={limits.version}
              placeholder={t.versionExample}
              autoComplete="off"
              {...invalid("version")}
            />
            {fieldError("version")}
            {os && <p className="text-muted-foreground">{t.os(os)}</p>}
          </div>
        )}

        <fieldset className="space-y-2">
          <legend className="mb-2 font-semibold leading-snug">{t.kind}</legend>
          <div className="grid grid-cols-3 gap-2">
            {getInquiryKinds(lang).map(({ id, label }, index) => (
              <label key={id} className={`${choiceClass} h-12 justify-center`}>
                <input
                  type="radio"
                  name="kind"
                  value={id}
                  defaultChecked={saved.kind ? saved.kind === id : index === 0}
                  className="sr-only"
                  {...invalid("kind")}
                />
                {label}
              </label>
            ))}
          </div>
          {fieldError("kind")}
        </fieldset>

        <div className="grid gap-x-4 gap-y-7 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="support-name">{t.name}</Label>
            <Input
              id="support-name"
              name="name"
              defaultValue={saved.name}
              maxLength={limits.name}
              autoComplete="name"
              {...invalid("name")}
            />
            {fieldError("name")}
          </div>
          <div className="space-y-2">
            <Label htmlFor="support-email">{t.email}</Label>
            <Input
              id="support-email"
              name="email"
              type="email"
              defaultValue={saved.email}
              maxLength={limits.email}
              autoComplete="email"
              {...invalid("email")}
            />
            {fieldError("email")}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="support-message">{t.message}</Label>
          <Textarea
            id="support-message"
            name="message"
            rows={8}
            defaultValue={saved.message}
            maxLength={limits.message}
            className="leading-relaxed"
            {...invalid("message")}
          />
          {fieldError("message")}
        </div>

        <div aria-hidden="true" className="absolute -left-[9999px]">
          <label>
            {t.trap}
            <input name={TRAP_FIELD} tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <input type="hidden" name="os" value={os} />

        <div className="space-y-4">
          {problem && (!problem.field || problem.field === "os") && (
            <p role="alert" className="font-medium text-destructive">
              {problem.error}
            </p>
          )}
          <Button
            type="submit"
            size="lg"
            aria-disabled={sending}
            className="w-full aria-disabled:opacity-60 sm:w-auto"
          >
            {sending ? t.sending : t.send}
          </Button>
          <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">
            {t.privacy}{" "}
            <Link href="/privacy" target="_blank" className={linkClass}>
              {t.policy}
            </Link>
          </p>
        </div>
      </form>
    </>
  );
}
