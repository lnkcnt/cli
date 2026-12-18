// @ts-check
import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";

/**
 * ESLint flat config for the lnkcnt CLI package.
 */
export default defineConfig([
    globalIgnores(["dist/**", ".claude/**", ".agents/**"]),
    {
        files: ["**/*.{js,ts}"],
        extends: [js.configs.recommended, tseslint.configs.recommended],
    },
    {
        files: ["**/*.ts"],
        rules: {
            "@typescript-eslint/naming-convention": [
                "warn",
                {
                    selector: "function",
                    format: ["camelCase", "PascalCase"],
                },
            ],
            "@typescript-eslint/no-unused-vars": "warn",
        },
    },
]);
