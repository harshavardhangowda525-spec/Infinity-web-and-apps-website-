import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import madePages from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/** Pages are made while building and kept beside the pictures; nothing is made again until the next deployment. */
export default defineCloudflareConfig({ incrementalCache: madePages, enableCacheInterception: true });
