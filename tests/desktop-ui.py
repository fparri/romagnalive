"""Browser QA with synthetic responses; no external source calls."""
from pathlib import Path
from urllib.parse import urlparse, parse_qs
import os
import re
import sys
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1] / 'web'
base = 'https://romagnalive.test/'
stops = [dict(basin='rimini', stopId=f'TEST{i}', targetId=str(i),
              name=f'Fermata sintetica {i+1}', routes=['9'], lat=44.0, lon=12.0)
         for i in range(5)]
arrival = dict(line='9', destination='Destinazione sintetica', status='estimate',
               waitMinutes=4, scheduledTime='10:00', predictedTime='10:04',
               rawStatus='4 min', tripId='TEST')
requests = []


def fake(route):
    u = urlparse(route.request.url)
    if u.netloc != 'romagnalive.test':
        return route.abort()
    if u.path == '/api.php':
        query = parse_qs(u.query)
        action = query.get('action', [''])[0]
        requests.append(query)
        data = {'catalog': {'version': 'fixture', 'stops': stops},
                'arrivals': [arrival]}.get(action, [])
        return route.fulfill(json={'schemaVersion': 1, 'state': 'ok', 'data': data})
    path = root / ('app.html' if u.path == '/' else u.path.lstrip('/'))
    return route.fulfill(path=path) if path.is_file() else route.abort()


def check_arrival(main):
    card = main.locator('.arrival')
    expect(card).to_have_count(1, timeout=15000)
    expect(card.get_by_text('Verso Destinazione sintetica', exact=True)).to_be_visible()
    eta = card.locator('.eta')
    # The ETA contains a text node AND a nested <small> prediction note.
    # Match the complete value, tolerating whitespace between the two nodes.
    expect(eta).to_be_visible()
    expect(eta).to_have_text(re.compile(r'^~4 min\s*Previsto 10:04$'))
    expect(eta.locator('small')).to_have_text('Previsto 10:04')


with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get('RL_CHROMIUM') or
        ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),
        headless=True, args=['--no-sandbox'])
    context = browser.new_context(viewport={'width': 1440, 'height': 900},
                                  color_scheme='light', service_workers='block')
    context.route('**/*', fake)
    page = context.new_page()
    page.set_default_timeout(10000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    main = page.locator('main')
    preview = page.locator('#search-preview')
    search = main.get_by_role('textbox', name='Cerca fermata', exact=True)
    try:
        page.goto(base)
        page.get_by_role('button', name='Esplora', exact=True).click()
        search.fill('sintetica')
        expect(main.get_by_text('5 fermate trovate', exact=True)).to_be_visible()
        expect(main.locator('.stop')).to_have_count(5)
        assert page.locator('nav').evaluate('el => getComputedStyle(el).position') == 'fixed'
        if len(sys.argv) > 1:
            page.screenshot(path=sys.argv[1])

        main.get_by_role('button', name='Fermata sintetica 1', exact=False).click()
        check_arrival(main)
        expect(preview).to_be_visible()
        expect(preview.locator('.selected')).to_have_count(1)
        expect(preview.locator('.selected')).to_contain_text('Fermata sintetica 1')
        assert abs(main.bounding_box()['y'] - preview.bounding_box()['y']) < 3

        preview.get_by_role('button', name='Fermata sintetica 2', exact=False).click()
        expect(main.get_by_role('heading', name='Fermata sintetica 2', exact=True)).to_be_visible()
        expect(preview.locator('.selected')).to_have_count(1)
        expect(preview.locator('.selected')).to_contain_text('Fermata sintetica 2')
        # A second live request may be delayed by the app's five-second throttle.
        check_arrival(main)
        assert [q['stopId'][0] for q in requests if q.get('action') == ['arrivals']][:2] == ['TEST0', 'TEST1'], requests

        for width in [1920, 1440, 1280, 1200, 1024, 900, 768, 390, 320]:
            page.set_viewport_size({'width': width, 'height': 900})
            if width >= 1200:
                expect(preview).to_be_visible()
            else:
                expect(preview).to_be_hidden()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width

        main.get_by_role('button', name='Torna alle fermate', exact=True).click()
        expect(main.get_by_text('5 fermate trovate', exact=True)).to_be_visible()
        expect(search).to_have_value('sintetica')
        search.fill('non trovato')
        expect(main.get_by_text('0 fermate trovate', exact=True)).to_be_visible()
        expect(main.locator('.stop')).to_have_count(0)
        assert not errors, errors
    except Exception:
        print('Richieste API sintetiche:', requests, flush=True)
        print('Errori JavaScript:', errors, flush=True)
        try:
            print('Vista al fallimento:', main.inner_text(timeout=1000), flush=True)
            print('Anteprima:', preview.inner_text(timeout=1000), flush=True)
        except Exception as diagnostic:
            print('Vista non disponibile:', diagnostic, flush=True)
        try:
            Path('qa-artifacts').mkdir(exist_ok=True)
            page.screenshot(path='qa-artifacts/desktop-failure.png', full_page=True, timeout=3000)
        except Exception as diagnostic:
            print('Screenshot non disponibile:', diagnostic, flush=True)
        raise
    finally:
        browser.close()
    print('Desktop UI: ricerca, split view, selezione, arrivi, ritorno mobile e 9 viewport OK (fixture).')
