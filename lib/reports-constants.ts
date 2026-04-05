/** Reports older than this are hidden from the API and eligible for deletion. */
export const REPORT_RETENTION_DAYS = 3;

/** Optional stricter cleanup window (e.g. for cron); defaults to same as retention. */
export const REPORT_DELETE_AFTER_DAYS = REPORT_RETENTION_DAYS;
