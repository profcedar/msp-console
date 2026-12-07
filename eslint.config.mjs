import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Money is exact decimal. These catch the common slips; money() also refuses JS numbers.
const noFloatMoney = {
  "no-restricted-globals": ["error", { name: "parseFloat", message: "Money is decimal: use money() from src/lib/money.ts." }],
  "no-restricted-properties": ["error", { object: "Number", property: "parseFloat", message: "Money is decimal: use money() from src/lib/money.ts." }],
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  { files: ["src/**/*.{ts,tsx}"], rules: noFloatMoney },
  {
    files: ["src/lib/**/*.ts", "src/domain/**/*.ts", "src/integrations/**/*.ts", "src/sync/**/*.ts"],
    ignores: ["**/*.test.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[raw=/^\\d*\\.\\d+$/]",
          message: "No float literals here: write money as a decimal string (\"12.50\").",
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
