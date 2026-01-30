/** @type {import('next').NextConfig} */
const withSourceMaps = require('@zeit/next-source-maps');

module.exports = withSourceMaps({
	// This issue is related to react-beautiful-dnd and solution is taken from this link.
	// https://github.com/atlassian/react-beautiful-dnd/issues/2396
	reactStrictMode: false,
	basePath: '',
	// Allows proxy calls to last longer. Needed when downloading large data files from CPv1
	experimental: {
		proxyTimeout: 5 * 60 * 1000, // 5 minutes
	},
	async rewrites() {
		return [
			{
				source: '/api/cpv2/:path*',
				destination: `${process.env.NEXT_PUBLIC_API_URL}/${process.env.NEXT_PUBLIC_API_VERSION}/:path*`,
				basePath: false,
			},
		];
	},
	async redirects() {
		return [
			{
				source: '/tasks',
				destination: '/tasks/all',
				permanent: true,
			},
		];
	},
	// For Bugsnag source maps
	publicRuntimeConfig: {
		BUGSNAG_KEY: process.env.NEXT_PUBLIC_BUGSNAG_KEY,
		STAGE: process.env.NODE_ENV || 'development',
		VERSION: process.env.HEROKU_RELEASE_VERSION || 'dev',
		COMMIT: process.env.HEROKU_SLUG_COMMIT || 'dev',
	},
});
