"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { api, ApiError } from "@/lib/api";
import { isValidSomaliPhone } from "@/lib/phone";
import { PhoneInput } from "./phone-input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Eye, EyeOff, Mail, Lock, User, X } from "lucide-react";
import { BrandMark } from "./brand-mark";
import { useT } from "@/lib/i18n";
import { toast } from "sonner";

export function AuthModal() {
  const t = useT();
  const { authModal, closeAuthModal, openAuthModal, setUser } = useStore();
  const router = useRouter();
  const isLogin = authModal === "login";
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Login fields
  // Login accepts one identifier: username, email or Somali phone number.
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);

  // Register fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [agree, setAgree] = useState(false);

  const passwordScore = scorePassword(password);

  /** Read the `?ref=CODE` query param from the current URL. Returns an empty
   *  string when no referral code is present (the common case). */
  function readRefParam(): string {
    if (typeof window === "undefined") return "";
    try {
      return new URLSearchParams(window.location.search).get("ref") ?? "";
    } catch {
      return "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const { user } = await api.login({ identifier, password });
        setUser(user);
        toast.success(
          t("auth.welcomeToast", { name: user.fullName.split(" ")[0] })
        );
        closeAuthModal();
        resetForm();
        // All roles (student, teacher, admin) land on the unified dashboard.
        router.push("/dashboard");
      } else {
        if (!agree) {
          toast.error(t("auth.termsRequired"));
          setLoading(false);
          return;
        }
        if (!isValidSomaliPhone(phone)) {
          toast.error(t("auth.invalidPhone"));
          setLoading(false);
          return;
        }
        const { user } = await api.register({
          fullName,
          email,
          username: username || undefined,
          phone,
          password,
          // Forward the `?ref=CODE` referral param (if present in the URL) so
          // the server can auto-link the referral + create the discount coupon.
          ref: readRefParam(),
        });
        setUser(user);
        toast.success(t("auth.createdToast"));
        closeAuthModal();
        resetForm();
        router.push("/dashboard");
      }
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : t("auth.unexpectedError");
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setIdentifier("");
    setEmail("");
    setPassword("");
    setFullName("");
    setUsername("");
    setPhone("");
    setAgree(false);
    setShowPassword(false);
  }

  return (
    <Dialog
      open={authModal !== null}
      onOpenChange={(open) => {
        if (!open) {
          closeAuthModal();
          resetForm();
        }
      }}
    >
      <DialogContent className="max-h-[92vh] max-w-md overflow-hidden p-0" showCloseButton={false}>
        {/* Header banner */}
        <div className="relative shrink-0 bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-900 px-6 py-7 text-white">
          <div className="hero-mesh absolute inset-0 opacity-60" />
          <DialogClose asChild>
            <button
              type="button"
              aria-label={t("common.close")}
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/25"
            >
              <X className="h-4 w-4" />
            </button>
          </DialogClose>
          <div className="relative flex items-center gap-3 pr-8">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <BrandMark className="h-7 w-auto" />
            </span>
            <div className="min-w-0">
              <p className="text-lg font-extrabold leading-tight">
                {isLogin ? t("auth.welcomeBackTitle") : t("auth.joinTitle")}
              </p>
              <p className="text-xs text-indigo-200">
                {isLogin
                  ? t("auth.loginSubtitle")
                  : t("auth.registerSubtitle")}
              </p>
            </div>
          </div>
        </div>

        <div className="max-h-[calc(92vh-7rem)] overflow-y-auto px-6 pb-6 pt-5">
          <DialogHeader className="mb-4 space-y-1">
            <DialogTitle className="text-xl">
              {isLogin ? t("auth.login") : t("auth.register")}
            </DialogTitle>
            <DialogDescription>
              {isLogin
                ? t("auth.loginDescription")
                : t("auth.registerDescription")}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {!isLogin && (
              <div className="space-y-1.5">
                <Label htmlFor="fullName">{t("auth.fullName")}</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t("contact.namePlaceholder")}
                    className="pl-9"
                    required
                  />
                </div>
              </div>
            )}

            {!isLogin && (
              <div className="space-y-1.5">
                <Label htmlFor="username">{t("auth.usernameOptional")}</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ahmed.hassan"
                    minLength={3}
                    maxLength={30}
                    autoComplete="username"
                    className="pl-9"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {t("auth.usernameHint")}
                </p>
              </div>
            )}

            {isLogin ? (
              <div className="space-y-1.5">
                <Label htmlFor="identifier">{t("auth.identifier")}</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="ahmed.hassan / you@example.com / 634085151"
                    autoComplete="username"
                    className="pl-9"
                    required
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {t("auth.identifierHint")}
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="email">{t("auth.email")}</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="pl-9"
                    required
                  />
                </div>
              </div>
            )}

            {!isLogin && (
              <div className="space-y-1.5">
                <Label htmlFor="phone">{t("auth.phone")}</Label>
                <PhoneInput id="phone" value={phone} onChange={setPhone} required />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="password">{t("auth.password")}</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-9 pr-9"
                  required
                  minLength={isLogin ? undefined : 12}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label={
                    showPassword ? t("auth.hidePassword") : t("auth.showPassword")
                  }
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {!isLogin && password.length > 0 && (
                <div className="flex items-center gap-2">
                  <div className="flex h-1.5 flex-1 gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`h-full flex-1 rounded-full transition-colors ${
                          passwordScore >= i
                            ? passwordScore <= 1
                              ? "bg-red-500"
                              : passwordScore <= 2
                                ? "bg-amber-500"
                                : passwordScore <= 3
                                  ? "bg-yellow-500"
                                  : "bg-indigo-500"
                            : "bg-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {[
                      t("auth.strengthWeak"),
                      t("auth.strengthFair"),
                      t("auth.strengthGood"),
                      t("auth.strengthStrong"),
                    ][passwordScore - 1] || t("auth.strengthWeak")}
                  </span>
                </div>
              )}
            </div>

            {isLogin ? (
              // G2/AUTH-4: the fake password-reset button is removed.
              // No reset backend exists, so the UI must not promise one.
              <div className="flex items-center">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={remember}
                    onCheckedChange={(v) => setRemember(!!v)}
                  />
                  {t("auth.rememberMe")}
                </label>
              </div>
            ) : (
              <label className="flex cursor-pointer items-start gap-2 text-sm">
                <Checkbox
                  checked={agree}
                  onCheckedChange={(v) => setAgree(!!v)}
                  className="mt-0.5"
                />
                <span className="text-muted-foreground">
                  {t("auth.agreeTerms")}{" "}
                  <Link href="/terms" className="font-medium text-indigo-600 hover:underline">
                    {t("auth.termsOfService")}
                  </Link>{" "}
                  {t("auth.and")}{" "}
                  <Link href="/privacy" className="font-medium text-indigo-700 hover:underline dark:text-indigo-200">
                    {t("auth.privacyPolicy")}
                  </Link>
                </span>
              </label>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 shadow-md shadow-indigo-500/30 hover:from-indigo-600 hover:to-indigo-700"
            >
              {loading
                ? t("auth.pleaseWait")
                : isLogin
                  ? t("auth.loginBtn")
                  : t("auth.createBtn")}
            </Button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs text-muted-foreground">{t("common.or")}</span>
            <Separator className="flex-1" />
          </div>

          <p className="text-center text-sm text-muted-foreground">
            {isLogin ? t("auth.noAccount") : t("auth.haveAccount")}{" "}
            <button
              type="button"
              onClick={() => openAuthModal(isLogin ? "register" : "login")}
              className="font-semibold text-indigo-600 hover:underline"
            >
              {isLogin ? t("auth.signUp") : t("auth.logIn")}
            </button>
          </p>

        </div>
      </DialogContent>
    </Dialog>
  );
}

function scorePassword(pw: string): number {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 12) score++;
  if (pw.length >= 16) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}
