import react from "@astrojs/react";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://brockcraft.github.io",
  integrations: [react()],
  output: "static",
  // Old address of the HCDE 530 MP2 collection.
  redirects: {
    "/hcde530/mp2": "/hcde530/",
  },
});
