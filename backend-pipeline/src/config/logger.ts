import { createLogger, format, transports } from "winston";
import config from "./env";

const isProd = config.isProduction;

const colors: Record<string, string> = {
  info: "\x1b[32m",
  warn: "\x1b[33m",
  error: "\x1b[31m",
  debug: "\x1b[36m",
  http: "\x1b[35m",
};
const reset = "\x1b[0m";
const dim = "\x1b[2m";
const bold = "\x1b[1m";

const pad = (n: number) => String(n).padStart(2, "0");

const formatTime = (ts: string | undefined): string => {
  const d = ts ? new Date(ts) : new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const prettyValue = (value: unknown): string => {
  if (value === undefined) return "";
  if (value === null) return "null";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean")
    return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

const prettyMetadata = (metadata: Record<string, unknown>): string =>
  Object.entries(metadata)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${dim}${k}${reset}=${prettyValue(v)}`)
    .join(" ");

const formatHttpLine = (info: Record<string, unknown>): string | null => {
  if (info.event !== "http.request") return null;
  const method = String(info.method ?? "?");
  const methodColor =
    method === "GET"
      ? "\x1b[36m"
      : method === "POST"
        ? "\x1b[32m"
        : method === "PUT" || method === "PATCH"
          ? "\x1b[33m"
          : method === "DELETE"
            ? "\x1b[31m"
            : reset;
  const status = Number(info.statusCode ?? 0);
  const statusColor =
    status >= 500
      ? "\x1b[31m"
      : status >= 400
        ? "\x1b[33m"
        : status >= 300
          ? "\x1b[36m"
          : "\x1b[32m";
  const time = `${Number(info.responseTimeMs ?? 0).toFixed(0)}ms`.padStart(7);

  const extras: string[] = [];
  if (info.ip) extras.push(`ip=${info.ip}`);
  const query = prettyValue(info.query);
  if (query && query !== "{}") extras.push(`query=${query}`);
  const body = prettyValue(info.body);
  if (body && body !== "{}") extras.push(`body=${body}`);

  return [
    `${dim}${formatTime(info.timestamp as string)}${reset}`,
    `${colors.info ?? ""}info${reset}`,
    `${bold}${methodColor}${method.padEnd(7)}${reset}`,
    `${String(info.route ?? info.message ?? "")}`,
    `${bold}${statusColor}${status}${reset}`,
    `${dim}${time}${reset}`,
    extras.length ? `${dim}${extras.join(" ")}${reset}` : "",
  ]
    .filter(Boolean)
    .join(" ");
};

const devFormat = format.combine(
  format.timestamp(),
  format.errors({ stack: true }),
  format((info) => {
    if (
      info.message &&
      typeof info.message === "object" &&
      !Array.isArray(info.message) &&
      !(info.message instanceof Error) &&
      !(info.message instanceof Date)
    ) {
      Object.assign(info, info.message);
      info.message = "";
    }
    return info;
  })(),
  format.printf((info) => {
    const { level, message, timestamp, ...metadata } = info as Record<
      string,
      unknown
    > & { level: string; message?: unknown; timestamp?: string };

    delete metadata.service;

    const httpLine = formatHttpLine({ ...metadata, timestamp, message });
    if (httpLine) return httpLine;

    const levelColor = colors[level] ?? reset;
    const label = `${levelColor}${level.padEnd(5)}${reset}`;
    const details = Object.keys(metadata).length
      ? ` ${dim}${prettyMetadata(metadata)}${reset}`
      : "";
    const msg = message === undefined ? "" : String(message);

    const stack = metadata.stack;
    if (typeof stack === "string") {
      delete metadata.stack;
      return `${dim}${formatTime(timestamp)}${reset} ${label} ${bold}${msg}${reset}\n${stack}`;
    }

    return `${dim}${formatTime(timestamp)}${reset} ${label} ${msg}${details}`;
  }),
);

const logger = createLogger({
  level: config.log.level,
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json(),
  ),
  defaultMeta: { service: "fastify-part" },
  transports: [
    new transports.Console({
      format: isProd
        ? format.combine(format.timestamp(), format.json())
        : devFormat,
    }),
  ],
});

const extended = logger as unknown as typeof logger & {
  fatal: typeof logger.error;
  trace: typeof logger.debug;
};
extended.fatal = logger.error.bind(logger);
extended.trace = logger.debug.bind(logger);

export default extended;
