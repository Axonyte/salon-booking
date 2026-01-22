"use client";
import React, { useState, useEffect } from "react";

const LanguageSwitcher: React.FC = () => {
    const [language, setLanguage] = useState("en");

    useEffect(() => {
        const savedLang = localStorage.getItem("language") || "en";
        setLanguage(savedLang);
    }, []);

    const handleLanguageToggle = (lang: string) => {
        setLanguage(lang);
        localStorage.setItem("language", lang);
        document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
        document.documentElement.lang = lang;
        window.location.reload(); // Reload to apply changes across components
    };

    return (
        <div className="flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded-lg dark:border-gray-800 bg-white dark:bg-gray-900">
            <button
                type="button"
                onClick={(e) => {
                    e.preventDefault();
                    handleLanguageToggle("en");
                }}
                className={`text-xs font-bold uppercase transition-colors ${language === "en" ? "text-brand-500" : "text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-400"}`}
            >
                EN
            </button>
            <div className="w-px h-3 bg-gray-200 dark:bg-gray-800"></div>
            <button
                type="button"
                onClick={(e) => {
                    e.preventDefault();
                    handleLanguageToggle("ar");
                }}
                className={`text-xs font-bold uppercase transition-colors ${language === "ar" ? "text-brand-500" : "text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-400"}`}
            >
                AR
            </button>
        </div>
    );
};

export default LanguageSwitcher;
