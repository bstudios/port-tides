export const SITE_URL = "https://port-tides.com";
export const LONDON = "Europe/London";

/**
 * Heights are published to the millimetre in the source data, but nobody can
 * predict an estuary that precisely. One decimal place matches the PDFs and
 * CSVs, so every format the site offers agrees with the others.
 */
export const formatHeight = (height: string | number): string =>
  Number(height).toFixed(1) + "m";

/** "13:07:00" -> "13:07" */
export const formatTime = (time: string): string => time.substring(0, 5);
