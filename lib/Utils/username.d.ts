export declare const USERNAME_MIN_LENGTH: 3;
export declare const USERNAME_MAX_LENGTH: 35;
export declare const USERNAME_PIN_LENGTH: 4;
export declare const UsernameValidationError: {
    INVALID_CHARACTER: string;
    INVALID_LENGTH: string;
    INVALID_NO_LETTERS: string;
    INVALID_PERIODS: string;
    INVALID_DOMAIN_SUFFIX: string;
    INVALID_WWW_PREFIX: string;
    INVALID_WORD: string;
};
export declare const stripUsernamePrefix: (username: string) => string;
export declare const displayUsername: (username: string) => string;
export declare const validateUsername: (username: string) => { isValid: boolean; errorType?: string };
export declare const isUsernamePin: (pin: string) => boolean;
export declare const normalizeUsername: (username: string) => string;
