// Determine the content type based on the request's Accept header, assume
// we are serving HTML by default.
function typeForRequest(request: Request) {
	// Just for debugging, if the request has a ?markdown query parameter,
	// serve markdown.
	const url = new URL(request.url);
	if (url.searchParams.has('markdown')) {
		return 'markdown';
	}

	const accept = request.headers.get('accept');
	if (accept && accept.includes('text/plain')) {
		return 'markdown';
	}

	return 'html';
}

// We want to accept trailing slashes to serve index files, so depending on
// the accepted content type, we need to return the appropriate extension.
function suffixForTypeAndPath(type: string, path: string) {
	if (path.endsWith('/')) {
		return `index${type === 'markdown' ? '.md' : '.html'}`;
	}

	return '';
}

export default {
	async fetch(request, env): Promise<Response> {
		const url = new URL(request.url);
		const path = url.pathname;
		const type = typeForRequest(request);

		const extension = suffixForTypeAndPath(type, path);
		const prefix = type === 'markdown' ? 'markdown' : 'html';
		return await env.ASSETS.fetch(`https://fake.host/${prefix}${path}${extension}`);
	},
} satisfies ExportedHandler<Env>;
