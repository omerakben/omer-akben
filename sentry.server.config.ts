// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import { monitoringData } from "@/lib/monitoring-data";
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://037f9dafac81d3bb73db1fe334894c17@o4510281391276032.ingest.us.sentry.io/4510281479880704",

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 1,


  dataCollection: monitoringData,
});
