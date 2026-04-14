import {
  defaultLanguage,
  isSupportedLanguage,
  Language,
  messages,
  TranslationMessages,
  TranslationValue,
} from "./config";

const LANGUAGE_STORAGE_KEY = "language";

const getNestedValue = (
  dictionary: TranslationMessages,
  path: string,
): TranslationValue | undefined => {
  return path.split(".").reduce<TranslationValue | undefined>((acc, part) => {
    if (acc && typeof acc === "object" && part in acc) {
      return (acc as TranslationMessages)[part];
    }
    return undefined;
  }, dictionary);
};

const interpolate = (
  template: string,
  params?: Record<string, string | number>,
): string => {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    params[key] !== undefined ? String(params[key]) : `{${key}}`,
  );
};

export const resolveLanguage = (rawLanguage?: string | null): Language => {
  if (rawLanguage && isSupportedLanguage(rawLanguage)) return rawLanguage;
  return defaultLanguage;
};

export const getCurrentLanguage = (): Language => {
  if (typeof window === "undefined") return defaultLanguage;
  return resolveLanguage(window.localStorage.getItem(LANGUAGE_STORAGE_KEY));
};

export const getTranslation = (
  key: string,
  language: Language,
  params?: Record<string, string | number>,
): string => {
  const value =
    getNestedValue(messages[language], key) ??
    getNestedValue(messages[defaultLanguage], key);
  if (typeof value !== "string") return key;
  return interpolate(value, params);
};

const literalArabicMap: Record<string, string> = {
  Home: "الرئيسية",
  "Create New Package": "إنشاء باقة جديدة",
  "Reports Version 1": "التقارير الإصدار 1",
  "Administrators Management": "إدارة المسؤولين",
  Notifications: "الإشعارات",
  "Create New Booking": "إنشاء حجز جديد",
  Gallery: "المعرض",
  "Branch Profile": "ملف الفرع",
  "Branches Management": "إدارة الفروع",
  "Service Packages": "باقات الخدمات",
  "Reports & Analytics": "التقارير والتحليلات",
  "Booking Details": "تفاصيل الحجز",
  "Global Invoices": "الفواتير العامة",
  "All Barbers": "كل الحلاقين",
  "Edit Package": "تعديل الباقة",
  "Booking Board": "لوحة الحجوزات",
  "System Administrators": "مسؤولو النظام",
  "Edit Barber": "تعديل الحلاق",
  "Amount display": "عرض المبالغ",
  Barbers: "الحلاقون",
  Settings: "الإعدادات",
  "Services Management": "إدارة الخدمات",
  Invoices: "الفواتير",
  "Packages Management": "إدارة الباقات",
  "Edit Service": "تعديل الخدمة",
  "Working Hours": "ساعات العمل",
  Services: "الخدمات",
  Employees: "الموظفون",
  "Add New Barber": "إضافة حلاق جديد",
  "My Profile": "ملفي الشخصي",
  "Booking History": "سجل الحجوزات",
  "Add New Service": "إضافة خدمة جديدة",
  "Create and manage salon locations across the network.":
    "إنشاء وإدارة مواقع الصالون عبر الشبكة.",
  "Manage your branch barbers and their schedules":
    "إدارة حلاقي الفرع وجداولهم.",
  "Manage your branch services, pricing and durations":
    "إدارة خدمات الفرع والأسعار والمدد.",
  "Manage and reassign daily appointments across barbers":
    "إدارة وإعادة تعيين مواعيد اليوم بين الحلاقين.",
  "Update profile, services, gallery, and working hours.":
    "تحديث الملف والخدمات والمعرض وساعات العمل.",
  "Adjust pricing, duration, and availability.":
    "تعديل السعر والمدة والتوفر.",
  "Bundle services and set a competitive price.":
    "تجميع الخدمات وتحديد سعر تنافسي.",
  "Manage and view professional barbers across all branches.":
    "إدارة وعرض الحلاقين المحترفين عبر كل الفروع.",
  "Name, contact, address, and map location for this salon.":
    "الاسم وبيانات التواصل والعنوان وموقع الخريطة لهذا الصالون.",
  "Branch profile, team, and performance": "ملف الفرع والفريق والأداء.",
  "Personal profile, password, and notification preferences.":
    "الملف الشخصي وكلمة المرور وتفضيلات الإشعارات.",
  "Create branch admins and assign them to locations.":
    "إنشاء مديري الفروع وتعيينهم على المواقع.",
  "Create login credentials for a new stylist at this branch.":
    "إنشاء بيانات تسجيل دخول لمصفف جديد في هذا الفرع.",
  "Update your branch bundle details.": "تحديث تفاصيل باقات الفرع.",
  "Alerts and updates for this branch": "التنبيهات والتحديثات لهذا الفرع.",
  "Manage bundled services and custom pricing.":
    "إدارة باقات الخدمات والأسعار المخصصة.",
  "View and manage branch payments and receipts":
    "عرض وإدارة مدفوعات وإيصالات الفرع.",
  "Services, time, status, and customer information.":
    "الخدمات والوقت والحالة ومعلومات العميل.",
  "Revenue, bookings, and trends for this branch.":
    "الإيرادات والحجوزات والاتجاهات لهذا الفرع.",
  "Barber details, services, and schedule":
    "تفاصيل الحلاق والخدمات والجدول.",
  "Set open hours for each day of the week.":
    "تحديد ساعات العمل لكل يوم من أيام الأسبوع.",
  "Name, price, duration, and branch for this offering.":
    "الاسم والسعر والمدة والفرع لهذه الخدمة.",
  "Showcase your branch's best work": "اعرض أفضل أعمال فرعك.",
  "Choose how prices and revenue appear across the admin panel. This applies only to your browser.":
    "اختر طريقة عرض الأسعار والإيرادات في لوحة الإدارة. هذا يطبق على متصفحك فقط.",
  "View and filter past appointments": "عرض وتصفية المواعيد السابقة.",
};

export const translateLiteral = (value: string, language: Language): string => {
  if (language !== "ar") return value;
  return literalArabicMap[value] ?? value;
};
