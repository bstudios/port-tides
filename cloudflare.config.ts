import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "port-tides",
		compatibilityDate: "2025-12-10",
		compatibilityFlags: [
			"nodejs_compat",
		],
		entrypoint: "@tanstack/react-start/server-entry",
		workersDev: false,
		previewUrls: true,
		observability: {
			enabled: false,
			headSamplingRate: 1,
			logs: {
				enabled: true,
				headSamplingRate: 1,
				persist: true,
				invocationLogs: true,
			},
			traces: {
				enabled: false,
				persist: true,
				headSamplingRate: 1,
			},
		},
		domains: [
			"port-tides.com",
			"www.port-tides.com",
		],
	},
});
