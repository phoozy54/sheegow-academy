"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n";

const SUPPORT_EMAIL = "info@sheegowacademy.com";

const STEPS = [
  "deleteAccount.step1",
  "deleteAccount.step2",
  "deleteAccount.step3",
  "deleteAccount.step4",
] as const;

export function DeleteAccountContent() {
  const t = useT();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">
        {t("deleteAccount.title")}
      </h1>
      <p className="mt-4 text-muted-foreground">
        {t("deleteAccount.intro")}{" "}
        <a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>
          {SUPPORT_EMAIL}
        </a>
        .
      </p>

      <h2 className="mt-8 text-xl font-semibold">
        {t("deleteAccount.appTitle")}
      </h2>
      <ol className="mt-3 list-decimal space-y-2 pl-6 text-muted-foreground">
        {STEPS.map((key) => (
          <li key={key}>{t(key)}</li>
        ))}
      </ol>

      <h2 className="mt-8 text-xl font-semibold">
        {t("deleteAccount.removedTitle")}
      </h2>
      <p className="mt-3 text-muted-foreground">{t("deleteAccount.removed")}</p>

      <h2 className="mt-8 text-xl font-semibold">
        {t("deleteAccount.cannotTitle")}
      </h2>
      <p className="mt-3 text-muted-foreground">
        {t("deleteAccount.cannot1")}{" "}
        <a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>
          {SUPPORT_EMAIL}
        </a>{" "}
        {t("deleteAccount.cannot2")}
      </p>

      <h2 className="mt-8 text-xl font-semibold">
        {t("deleteAccount.moreTitle")}
      </h2>
      <p className="mt-3 text-muted-foreground">
        {t("deleteAccount.more1")}{" "}
        <Link className="underline" href="/privacy">
          {t("deleteAccount.privacyLink")}
        </Link>{" "}
        {t("deleteAccount.more2")}
      </p>
    </div>
  );
}
