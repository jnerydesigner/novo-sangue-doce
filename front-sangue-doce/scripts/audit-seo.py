#!/usr/bin/env python3
"""Verifica sinais básicos de SEO no HTML e nas respostas HTTP públicas."""
import argparse
from datetime import datetime, timezone
from pathlib import Path
from html.parser import HTMLParser
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler
import xml.etree.ElementTree as ET


class Redirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        self.chain.append((code, req.full_url, newurl))
        return super().redirect_request(req, fp, code, msg, headers, newurl)


class HeadParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = []
        self.robots = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'link' and 'canonical' in attrs.get('rel', '').lower().split():
            self.canonical.append(attrs.get('href', ''))
        if tag == 'meta' and attrs.get('name', '').lower() in ('robots', 'googlebot'):
            self.robots.append(attrs.get('content', '').lower())


def request(url):
    handler = Redirects()
    handler.chain = []
    opener = build_opener(handler)
    try:
        response = opener.open(Request(url, headers={'User-Agent': 'SangueDoceSEOAudit/1.0'}), timeout=20)
    except HTTPError as error:
        response = error
    with response:
        return response.status, response.geturl(), response.headers, response.read(10_000_000), handler.chain


def equivalent_url(first, second):
    a, b = urlsplit(first), urlsplit(second)
    return (a.scheme, a.netloc, a.path or "/", a.query, a.fragment) == (b.scheme, b.netloc, b.path or "/", b.query, b.fragment)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', default='https://sanguedoce.com.br', help='Origem pública do site')
    parser.add_argument('--amostra', type=int, default=10, help='Máximo de URLs do sitemap a verificar (padrão: 10)')
    parser.add_argument('--log', default='front-sangue-doce/seo-audit.log', help='Caminho do relatório (padrão: front-sangue-doce/seo-audit.log)')
    args = parser.parse_args()
    base = args.url.rstrip('/')
    if urlsplit(base).scheme not in ('http', 'https') or not urlsplit(base).netloc or args.amostra < 0:
        parser.error('Informe uma URL HTTP(S) válida e uma amostra não negativa.')
    failures = []
    lines = []

    def log(message):
        print(message)
        lines.append(message)

    log(f'Auditoria SEO — {datetime.now(timezone.utc).isoformat()}')
    log(f'Origem: {base}; amostra do sitemap: {args.amostra}')

    def report(ok, text):
        log(f'{"OK" if ok else "FALHA"}: {text}')
        if not ok:
            failures.append(text)

    def get(path):
        url = urljoin(base + '/', path.lstrip('/'))
        try:
            return request(url)
        except (URLError, OSError, ValueError) as error:
            report(False, f'{url}: {error}')
            return None

    robots = get('/robots.txt')
    if robots:
        status, final, _, body, _ = robots
        text = body.decode('utf-8', errors='replace')
        report(status == 200, f'robots.txt: HTTP {status}')
        report(f'sitemap: {base}/sitemap.xml'.lower() in text.lower(), 'robots.txt aponta para o sitemap público')
        log('INFO: confira grupos de user-agent no robots.txt; bloqueios específicos podem se sobrepor.')

    sitemap = get('/sitemap.xml')
    locations = []
    if sitemap:
        status, _, _, body, _ = sitemap
        report(status == 200, f'sitemap.xml: HTTP {status}')
        try:
            root = ET.fromstring(body)
            locations = [node.text.strip() for node in root.findall('{*}url/{*}loc') if node.text]
            report(root.tag.endswith('urlset') and bool(locations), f'sitemap XML válido: {len(locations)} URLs')
            report(all(urlsplit(url).scheme == 'https' and urlsplit(url).netloc == urlsplit(base).netloc for url in locations), 'URLs do sitemap usam HTTPS e o domínio informado')
        except ET.ParseError as error:
            report(False, f'sitemap XML inválido: {error}')

    def check_page(path, canonical=None, noindex=None):
        result = get(path)
        if not result:
            return
        status, final, headers, body, chain = result
        report(status == 200, f'{path}: HTTP {status}')
        head = HeadParser()
        head.feed(body.decode('utf-8', errors='replace'))
        directives = ','.join(head.robots + [headers.get('X-Robots-Tag', '').lower()])
        indexed = 'noindex' not in directives
        if canonical is not None:
            expected = base + canonical
            report(len(head.canonical) == 1 and equivalent_url(head.canonical[0], expected), f'{path}: canonical {head.canonical or "ausente"} (esperado {expected})')
        if noindex is not None:
            report(indexed != noindex, f'{path}: {"noindex presente" if not indexed else "sem noindex"}')
        if chain:
            log(f'INFO: {path}: redirecionamentos {chain}; destino {final}')

    for path, canonical, noindex in [
        ('/', '/', False), ('/articles', '/articles', False),
        ('/articles?pagina=2', '/articles?pagina=2', False),
        ('/recipes', '/recipes', False), ('/recipes?pagina=2', '/recipes?pagina=2', False),
        ('/login', None, True), ('/signup', None, True), ('/newsletter/confirm', None, True),
    ]:
        check_page(path, canonical, noindex)

    for url in locations[:args.amostra]:
        try:
            status, final, headers, body, chain = request(url)
            head = HeadParser()
            head.feed(body.decode('utf-8', errors='replace'))
            directives = ','.join(head.robots + [headers.get('X-Robots-Tag', '').lower()])
            report(status == 200 and not chain and final == url and len(head.canonical) == 1 and equivalent_url(head.canonical[0], url) and 'noindex' not in directives,
                   f'sitemap: {url}: HTTP {status}, canonical {head.canonical or "ausente"}, redirecionamentos {len(chain)}, noindex {"noindex" in directives}')
        except (URLError, OSError, ValueError) as error:
            report(False, f'sitemap: {url}: {error}')

    for old, new in [('/materias', '/articles'), ('/receitas', '/recipes')]:
        result = get(old)
        if result:
            status, final, _, _, chain = result
            report(status == 200 and final == base + new and len(chain) == 1 and chain[0][0] in (301, 308),
                   f'{old}: redirecionamento permanente único para {new}: {chain}')

    # URLs específicas do relatório de cobertura do Search Console.
    examples = [
        (base + '/materias/exercicio-fisico-e-diabetes-recomendacoes-da-sbd',
         base + '/articles/exercicio-fisico-e-diabetes-recomendacoes-da-sbd'),
    ]
    parsed_base = urlsplit(base)
    if not parsed_base.netloc.startswith('www.'):
        examples.append((parsed_base.scheme + '://www.' + parsed_base.netloc +
                         '/recipes/file-de-peito-de-frango-com-leite-de-coco',
                         base + '/recipes/file-de-peito-de-frango-com-leite-de-coco'))
    for source, expected in examples:
        try:
            status, final, _, _, chain = request(source)
            report(status == 200 and final == expected and bool(chain) and
                   all(step[0] in (301, 308) for step in chain),
                   f'URL histórica: {source}: HTTP {status}, destino {final}, redirecionamentos {chain}')
        except (URLError, OSError, ValueError) as error:
            report(False, f'URL histórica: {source}: {error}')

    missing = get('/pagina-inexistente-auditoria-seo')
    if missing:
        report(missing[0] == 404, f'Página inexistente: HTTP {missing[0]} (esperado 404)')
    log('\nINFO: convite com token, X-Robots-Tag em todas as rotas, Core Web Vitals e estado do GSC exigem validação adicional.')
    log(f'Resultado: {len(failures)} falha(s).')
    try:
        log_path = Path(args.log)
        log_path.parent.mkdir(parents=True, exist_ok=True)
        log_path.write_text('\n'.join(lines) + '\n', encoding='utf-8')
        print(f'Relatório salvo em: {log_path.resolve()}')
    except OSError as error:
        print(f'FALHA: não foi possível salvar o relatório: {error}', file=sys.stderr)
        return 1
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
