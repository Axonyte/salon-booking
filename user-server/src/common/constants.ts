export const VALIDATION_MESSAGES = {
    EMAIL: 'Please provide a valid email address',
    REQUIRED: 'is required',
    MUST_BE_STRING: 'must be a string',
};

export const REGEX = {
    PASSWORD: {
        regex: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/,
        message: 'Password must be at least 8 characters long and contain at least one letter and one number',
    },
};