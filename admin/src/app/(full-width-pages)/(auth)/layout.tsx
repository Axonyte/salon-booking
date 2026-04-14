"use client";
import GridShape from "@/components/common/GridShape";
import { ThemeProvider } from "@/context/ThemeContext";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import LanguageSwitcher from "@/components/common/LanguageSwitcher";
import { useI18n } from "@/i18n/I18nProvider";

function AuthLayoutInner({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();

  return (
    <div className="relative p-6 bg-white z-1 dark:bg-gray-900 sm:p-0">
      <div className="absolute top-6 right-6 z-50">
        <LanguageSwitcher />
      </div>
      <ThemeProvider>
        <div className="relative flex lg:flex-row w-full h-screen justify-center flex-col  dark:bg-gray-900 sm:p-0">
          {children}
          <div className="lg:w-1/2 w-full h-full bg-brand-950 dark:bg-white/5 lg:grid items-center hidden">
            <div className="relative items-center justify-center  flex z-1">
              <GridShape />
              <div className="flex flex-col items-center max-w-xs">
                <Link href="/" className="block mb-4">
                  <Image
                    width={231}
                    height={48}
                    src="/images/logo/logo-salon.png"
                    alt="Salon Logo"
                    className="dark:hidden"
                  />
                  <Image
                    width={231}
                    height={48}
                    src="/images/logo/logo-salon-dark.png"
                    alt="Salon Logo"
                    className="hidden dark:block"
                  />
                </Link>
                <p className="text-center text-gray-400 dark:text-white/60">
                  {t("signIn.authLayoutDesc")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </ThemeProvider>
    </div>
  );
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthLayoutInner>{children}</AuthLayoutInner>;
}
