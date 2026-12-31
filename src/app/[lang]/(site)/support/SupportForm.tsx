"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getApp } from "@/lib/data/apps";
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
    app: "어떤 앱인가요?",
    version: "앱 버전 (몰라도 됩니다)",
    versionExample: "예: 0.1.0",
    os: (os: string) => `쓰고 계신 ${os} 정보도 함께 보냅니다.`,
    kind: "종류",
    name: "이름",
    email: "답을 받을 이메일",
    message: "내용",
    trap: "이 칸은 비워 두세요",
    send: "문의 보내기",
    sending: "보내는 중",
    privacy:
      "이름, 이메일, 내용과 앱 버전, OS 정보를 저장합니다. 답을 드리고 앱을 고치는 데만 씁니다.",
    failed: "문의를 보내지 못했습니다. 잠시 뒤에 다시 보내 주세요.",
    offline: "문의를 보내지 못했습니다. 인터넷 연결을 확인해 주세요.",
    done: "문의를 받았습니다",
    reply: ["답은 ", " 주소로 드립니다."],
    again: "하나 더 보내기",
  },
  en: {
    app: "Which app is it about?",
    version: "App version (optional)",
    versionExample: "Example: 0.1.0",
    os: (os: string) => `Your system details (${os}) will be sent too.`,
    kind: "What kind of message is it?",
    name: "Name",
    email: "Email for the reply",
    message: "Message",
    trap: "Leave this field empty",
    send: "Send message",
    sending: "Sending",
    privacy:
      "Your name, email, message, app version and system details are stored. They’re used only to reply to you and fix the apps.",
    failed: "Your message couldn’t be sent. Try again in a little while.",
    offline: "Your message couldn’t be sent. Check your internet connection.",
    done: "Message received",
    reply: ["The reply will go to ", "."],
    again: "Send another message",
  },
};

const choiceClass =
  "flex cursor-pointer items-center rounded-md border border-input bg-card font-semibold transition-colors hover:border-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background";

/** 적던 문의. 언어를 바꾸면 폼이 새로 만들어지므로 이 탭의 메모리에 들고 있다가 다시 채운다 */
let draft: Partial<Record<string, string>> = {};

export default function SupportForm({
  lang,
  prefill,
}: {
  lang: Lang;
  prefill: Prefill;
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
  const aboutApp = app !== "" && app !== GENERAL;
  const os = fromApp && aboutApp ? prefill.os : "";

  useEffect(() => {
    if (sentTo) doneRef.current?.focus();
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
        className="self-start rounded-md border bg-card p-6 focus:outline-none sm:p-8"
      >
        <h2 className="text-2xl font-extrabold tracking-tight">{t.done}</h2>
        <p className="mt-2 leading-relaxed text-muted-foreground">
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
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onChange={keepDraft}
      noValidate
      className="relative space-y-7 lg:pt-6"
    >
      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold leading-snug">{t.app}</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {getInquiryApps(lang).map(({ id, label }) => {
            const info = getApp(id);
            return (
              <label
                key={id}
                data-paper={info?.paper}
                className={`${choiceClass} min-h-16 gap-2.5 px-3 py-2 leading-tight ${
                  info
                    ? "has-[:checked]:border-paper-day has-[:checked]:bg-paper-day has-[:checked]:text-[#1b1c22]"
                    : "has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground"
                }`}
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
                {info && (
                  <Image
                    src={info.icon}
                    alt=""
                    width={40}
                    height={40}
                    className="h-10 w-10 shrink-0"
                  />
                )}
                {label}
              </label>
            );
          })}
        </div>
        {fieldError("app")}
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
            <label
              key={id}
              className={`${choiceClass} h-12 justify-center has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground`}
            >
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
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t.privacy}
        </p>
      </div>
    </form>
  );
}
