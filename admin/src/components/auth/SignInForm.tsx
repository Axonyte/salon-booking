"use client";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "@/icons";
import Link from "next/link";
import React, { useState } from "react";

import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import toast from "react-hot-toast";
import { useI18n } from "@/i18n/I18nProvider";

export default function SignInForm() {
  const { t } = useI18n();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error(t("signIn.fillAllFields"));
      return;
    }

    setIsLoading(true);
    try {
      const data = await authService.login({ email, password });
      await authService.setAuthCookie(data.access_token);
      localStorage.setItem("auth_token", data.access_token);
      toast.success(t("signIn.loginSuccess"));
      // Use window.location for full page reload to ensure cookie is available
      window.location.href = "/";
    } catch (error: any) {
      const message = error.response?.data?.message || t("signIn.loginFailed");
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full">

      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8 text-center">
            <h1 className="mb-2 font-bold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              {t("signIn.title")}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t("signIn.subtitle")}
            </p>
          </div>
          <div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                <div>
                  <Label>{t("signIn.email")}</Label>
                  <Input
                    placeholder="admin@salon.com"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <Label className="mb-0">{t("signIn.password")}</Label>
                    <Link
                      href="/forgot-password"
                      className="text-xs text-brand-500 hover:text-brand-600 font-medium"
                    >
                      {t("signIn.forgotPassword")}
                    </Link>
                  </div>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <span
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2 text-gray-400"
                    >
                      {showPassword ? (
                        <EyeIcon className="w-5 h-5" />
                      ) : (
                        <EyeCloseIcon className="w-5 h-5" />
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 py-2">
                  <input type="checkbox" className="w-4 h-4 rounded text-brand-500 focus:ring-brand-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">{t("signIn.rememberDevice")}</span>
                </div>

                <div>
                  <Button className="w-full py-3" size="sm" type="submit" disabled={isLoading}>
                    {isLoading ? t("signIn.loggingIn") : t("signIn.login")}
                  </Button>
                </div>
              </div>
            </form>

            <div className="mt-8 text-center border-t border-gray-100 pt-6 dark:border-gray-800">
              <p className="text-xs text-gray-400">
                {t("signIn.termsText")} <a href="#" className="underline">{t("signIn.termsLink")}</a> {t("signIn.andText")} <a href="#" className="underline">{t("signIn.privacyLink")}</a>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
