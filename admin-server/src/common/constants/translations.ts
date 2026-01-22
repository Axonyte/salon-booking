export const TRANSLATIONS = {
    SUCCESS: {
        SEEDING_COMPLETED: {
            en: 'Seeding completed successfully',
            ar: 'تم الانتهاء من عملية بذر البيانات بنجاح',
        },
    },
    ERROR: {
        AUTH: {
            INVALID_CREDENTIALS: {
                en: 'Invalid credentials',
                ar: 'بيانات الاعتماد غير صالحة',
            },
            USER_NOT_FOUND: {
                en: 'User no longer exists',
                ar: 'المستخدم لم يعد موجوداً',
            },
            PASSWORD_CHANGED: {
                en: 'Password has been changed. Please login again.',
                ar: 'تم تغيير كلمة المرور. يرجى تسجيل الدخول مرة أخرى.',
            },
            AUTHENTICATION_REQUIRED: {
                en: 'Authentication required',
                ar: 'مطلوب المصادقة',
            },
        },
        ACCESS: {
            FORBIDDEN: {
                en: 'Access denied. You do not have permission to access this resource.',
                ar: 'تم رفض الوصول. ليس لديك تصريح للوصول إلى هذا المورد.',
            },
            PERMISSION_DENIED: {
                en: "Access denied: Missing required permission '{permission}'",
                ar: "تم رفض الوصول: مفقود الإذن المطلوب '{permission}'",
            },
            ROLE_UPDATED: {
                en: 'Access denied. Your role or permissions have been updated.',
                ar: 'تم رفض الوصول. تم تحديث دورك أو أذوناتك.',
            },
        },
        GENERIC: {
            NOT_FOUND: {
                en: '{item} not found',
                ar: 'لم يتم العثور على {item}',
            },
            FILE_REQUIRED: {
                en: 'File is required',
                ar: 'الملف مطلوب',
            },
        },
    },
    VALIDATION: {
        REQUIRED: {
            en: '{field} is required',
            ar: '{field} مطلوب',
        },
        MUST_BE_STRING: {
            en: '{field} must be a string',
            ar: '{field} يجب أن يكون نصاً',
        },
        MUST_BE_NUMBER: {
            en: '{field} must be a valid number',
            ar: '{field} يجب أن يكون رقماً صحيحاً',
        },
        MIN_LENGTH: {
            en: '{field} must be at least {min} characters',
            ar: '{field} يجب أن يكون {min} أحرف على الأقل',
        },
        MAX_LENGTH: {
            en: '{field} must not exceed {max} characters',
            ar: '{field} يجب ألا يتجاوز {max} أحرف',
        },
        MIN_VALUE: {
            en: '{field} cannot be less than {min}',
            ar: '{field} لا يمكن أن يكون أقل من {min}',
        },
        MAX_VALUE: {
            en: '{field} cannot exceed {max}',
            ar: '{field} لا يمكن أن يتجاوز {max}',
        },
        INVALID_ID: {
            en: '{field} must be a valid ID',
            ar: '{field} يجب أن يكون معرفاً صالحاً',
        },
        ARRAY_REQUIRED: {
            en: '{field} must be an array',
            ar: '{field} يجب أن يكون مصفوفة',
        },
        EMAIL: {
            en: 'Please provide a valid email address',
            ar: 'يرجى تقديم عنوان بريد إلكتروني صالحة',
        },
    },
    FIELD: {
        NAME: { en: 'Name', ar: 'الاسم' },
        EMAIL: { en: 'Email', ar: 'البريد الإلكتروني' },
        PASSWORD: { en: 'Password', ar: 'كلمة المرور' },
        PRICE: { en: 'Price', ar: 'السعر' },
        DURATION: { en: 'Duration', ar: 'المدة' },
        PHONE: { en: 'Phone number', ar: 'رقم الهاتف' },
        DESCRIPTION: { en: 'Description', ar: 'الوصف' },
        SERVICES: { en: 'Services', ar: 'الخدمات' },
        IDTOKEN: { en: 'ID Token', ar: 'رمز الهوية' },
    },
    ITEM: {
        BOOKING: { en: 'Booking', ar: 'الحجز' },
        USER: { en: 'User', ar: 'المستخدم' },
        SERVICE: { en: 'Service', ar: 'الخدمة' },
        PACKAGE: { en: 'Package', ar: 'الحزمة' },
        BRANCH: { en: 'Branch', ar: 'الفرع' },
    }
};
