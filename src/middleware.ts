import { NextResponse, NextMiddleware, NextFetchEvent } from 'next/server';
import type { NextRequest } from 'next/server';

type MiddlewareFactory = (middleware: NextMiddleware) => NextMiddleware;

const httpsMiddleware: MiddlewareFactory = (next) => {
	return async (request: NextRequest, _next: NextFetchEvent) => {
		const currentEnv = process.env.NODE_ENV;
		const host = request.headers.get('host');
		const proto = request.headers.get('x-forwarded-proto');
		const isHttps = proto && proto.indexOf('https') !== -1;
		if (currentEnv !== 'development' && !isHttps) {
			return NextResponse.redirect(`https://${host}${request.nextUrl.pathname}`, 308);
		}
		return next(request, _next);
	};
};

const proxyMiddleware: MiddlewareFactory = (next) => {
	return async (request: NextRequest, _next: NextFetchEvent) => {
		const isCpv1 = request.nextUrl.pathname.startsWith('/api/cpv1');
		const isCpv1Dev = request.nextUrl.pathname.startsWith('/api/cpv1-dev');

		if (!isCpv1 && !isCpv1Dev) {
			return next(request, _next);
		}

		let url = '';
		const requestHeaders = new Headers(request.headers);
		requestHeaders.set('Content-Type', 'application/json');
		requestHeaders.set('Accept', 'application/vnd.tablecloth.v1');

		if (isCpv1) {
			requestHeaders.set(
				'Authorization',
				`Token token=${process.env.NEXT_PUBLIC_CPV1_TOKEN}`,
			);
			const path = request.nextUrl.pathname.replace('/api/cpv1/', '');
			url = `${process.env.NEXT_PUBLIC_CPV1_API_URL}/${path}`;
		}
		if (isCpv1Dev) {
			requestHeaders.set(
				'Authorization',
				`Token token=${process.env.NEXT_PUBLIC_CPV1_DEV_TOKEN}`,
			);
			const path = request.nextUrl.pathname.replace('/api/cpv1-dev/', '');
			url = `${process.env.NEXT_PUBLIC_CPV1_DEV_API_URL}/${path}`;
		}

		return NextResponse.rewrite(url, {
			request: {
				headers: requestHeaders,
			},
		});
	};
};

function middlewareStack(functions: MiddlewareFactory[] = [], index = 0): NextMiddleware {
	const current = functions[index];
	if (current) {
		const next = middlewareStack(functions, index + 1);
		return current(next);
	}
	return () => NextResponse.next();
}

const middlewares = [httpsMiddleware, proxyMiddleware];
export default middlewareStack(middlewares);
