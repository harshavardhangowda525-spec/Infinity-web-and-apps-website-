import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", ".cloudflare/**", ".wrangler/**", "node_modules/**", "next-env.d.ts", "playwright-report/**", "test-results/**"] },
  ...next,
  ...typescript,
  {
    // React Three Fiber scenes change three.js objects inside useFrame on purpose.
    files: ["components/scene/**"],
    rules: { "react-hooks/immutability": "off" },
  },
];
export default config;
