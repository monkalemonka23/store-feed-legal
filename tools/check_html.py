# -*- coding: utf-8 -*-
"""Struktura HTML bez przegladarki: niezamkniete tagi, zduplikowane id,
martwe kotwice, bledne dane strukturalne.

Przegladarka sama naprawia zly HTML, wiec axe tego nie widzi - 2026-12-15
zepsuty <ul> w cenniku przeszedl przez komplet testow i wszedl na strone.

  python3 tools/check_html.py
"""
import glob
import html.parser
import json
import re
import sys

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
        'meta', 'param', 'source', 'track', 'wbr'}
PAGES = ['index.html', 'store-feed-new-arrivals/index.html', 'privacy-policy/index.html',
         'store-feed-new-arrivals/terms/index.html', '404.html']


class Struct(html.parser.HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.bad = []
        self.ids = {}
        self.hrefs = []
        self.h = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get('id'):
            if a['id'] in self.ids:
                self.bad.append('zduplikowane id="%s" (linie %d i %d)'
                                % (a['id'], self.ids[a['id']], self.getpos()[0]))
            else:
                self.ids[a['id']] = self.getpos()[0]
        if tag == 'a' and a.get('href', '').startswith('#'):
            self.hrefs.append((a['href'][1:], self.getpos()[0]))
        if tag in ('use',) and a.get('href', '').startswith('#'):
            self.hrefs.append((a['href'][1:], self.getpos()[0]))
        if re.fullmatch(r'h[1-6]', tag):
            self.h.append((int(tag[1]), self.getpos()[0]))
        if tag not in VOID:
            self.stack.append((tag, self.getpos()[0]))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID and self.stack and self.stack[-1][0] == tag:
            self.stack.pop()

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            self.bad.append('zamkniecie bez otwarcia </%s>, linia %d' % (tag, self.getpos()[0]))
            return
        if self.stack[-1][0] == tag:
            self.stack.pop()
            return
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                for t2, l2 in self.stack[i + 1:]:
                    self.bad.append('niezamkniety <%s> z linii %d (zamyka go </%s> w linii %d)'
                                    % (t2, l2, tag, self.getpos()[0]))
                del self.stack[i:]
                return
        self.bad.append('zamkniecie bez otwarcia </%s>, linia %d' % (tag, self.getpos()[0]))


def check(path):
    src = open(path, encoding='utf-8').read()
    p = Struct()
    p.feed(src)
    bad = list(p.bad)
    for tag, line in p.stack:
        bad.append('niezamkniety <%s> z linii %d (do konca pliku)' % (tag, line))
    for frag, line in p.hrefs:
        if frag and frag not in p.ids:
            bad.append('martwa kotwica #%s, linia %d' % (frag, line))
    ones = [n for n, _ in p.h if n == 1]
    if len(ones) != 1:
        bad.append('naglowkow h1: %d (ma byc 1)' % len(ones))
    prev = 0
    for n, line in p.h:
        if prev and n > prev + 1:
            bad.append('przeskok w hierarchii naglowkow: h%d po h%d, linia %d' % (n, prev, line))
        prev = n
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', src, re.S):
        try:
            json.loads(m.group(1))
        except ValueError as e:
            bad.append('application/ld+json nie parsuje sie: %s' % e)
    for m in re.finditer(r'(?:href|src)="(/[^"#?]+)', src):
        f = m.group(1).lstrip('/')
        if not glob.glob(f) and not f.endswith('/'):
            bad.append('brak pliku: %s' % m.group(1))
    return bad


def main():
    total = 0
    for path in PAGES:
        bad = check(path)
        total += len(bad)
        print('%-42s %d' % (path, len(bad)))
        for b in bad:
            print('    ', b)
    print('\nSTRUKTURA, suma problemow:', total)
    return 1 if total else 0


if __name__ == '__main__':
    raise SystemExit(main())
