/*
 * UA Online — окремий каталог українських онлайн-джерел для Lampa
 * Версія 0.3.0
 *
 * Не використовує код Z01, Lampac або власний сервер.
 * Відкриває офіційні сторінки сайтів. Пряме відтворення не заявляється,
 * доки для конкретного джерела не підтверджено сумісний і дозволений API/потік.
 */
(function () {
    'use strict';

    var COMPONENT = 'ua_online_catalog';
    var MENU_TITLE = 'UA Online';
    var READY_KEY = 'ua_online_plugin_ready';

    if (window[READY_KEY]) return;
    window[READY_KEY] = true;

    var SOURCES = [
        { id: 'uaflix', title: 'UAFlix', url: 'https://uaflix.org/', category: 'films', description: 'Фільми та серіали українською', mark: 'UA' },
        { id: 'uaserials', title: 'UASerials', url: 'https://uaserials.ax/', category: 'serials', description: 'Серіали українською мовою', mark: 'SER' },
        { id: 'eneyida', title: 'Енеїда', url: 'https://eneyida.tv/', category: 'films', description: 'Фільми, серіали та мультфільми', mark: 'EN' },
        { id: 'uafilm', title: 'UAFilm', url: 'https://uafilm.me/', category: 'films', description: 'Український онлайн-каталог', mark: 'UA' },
        { id: 'uamovie', title: 'UA.movie', url: 'https://ua.movie/', category: 'films', description: 'Україномовний кінокаталог', mark: 'MOV' },
        { id: 'uakino', title: 'UAKino', url: 'https://uakino.me/', category: 'films', description: 'Фільми та серіали українською', mark: 'KINO' }
    ];

    var styles = [
        '.ua-online{padding:1.5em 3em 4em;color:var(--color-text);}',
        '.ua-online__head{display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5em;}',
        '.ua-online__title{font-size:2.1em;font-weight:700;letter-spacing:.01em;}',
        '.ua-online__sub{font-size:1em;opacity:.58;margin-top:.35em;}',
        '.ua-online__filters{display:flex;flex-wrap:wrap;gap:.65em;margin:1.2em 0 1.7em;}',
        '.ua-online__filter{padding:.65em 1.15em;border-radius:2em;background:rgba(255,255,255,.07);font-size:1em;}',
        '.ua-online__filter.focus,.ua-online__card.focus{background:rgba(255,255,255,.17);}',
        '.ua-online__filter.active{background:rgba(255,255,255,.2);}',
        '.ua-online__grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(18em,1fr));gap:1em;}',
        '.ua-online__card{display:flex;align-items:center;gap:1em;min-height:7.2em;padding:1.05em 1.2em;border-radius:.8em;background:linear-gradient(135deg,rgba(255,255,255,.105),rgba(255,255,255,.035));border:1px solid rgba(255,255,255,.055);transition:background .15s ease;}',
        '.ua-online__mark{width:3.5em;height:3.5em;flex:0 0 3.5em;display:flex;align-items:center;justify-content:center;border-radius:.65em;background:rgba(255,255,255,.12);font-size:.92em;font-weight:800;letter-spacing:.04em;}',
        '.ua-online__info{min-width:0;flex:1;}',
        '.ua-online__name{font-size:1.18em;font-weight:700;margin-bottom:.35em;}',
        '.ua-online__desc{font-size:.88em;opacity:.62;line-height:1.35;}',
        '.ua-online__meta{font-size:.76em;opacity:.42;margin-top:.55em;overflow-wrap:anywhere;}',
        '.ua-online__arrow{font-size:1.45em;opacity:.48;padding-left:.3em;}',
        '.ua-online__note{margin-top:1.7em;padding:1em 1.2em;border-radius:.65em;background:rgba(255,255,255,.045);font-size:.88em;line-height:1.5;opacity:.72;}',
        '.ua-online__empty{padding:2em;opacity:.55;text-align:center;}',
        '@media(max-width:700px){.ua-online{padding:1em 1.2em 3em}.ua-online__grid{grid-template-columns:1fr}}'
    ].join('');

    function addStyle() {
        if (document.getElementById('ua-online-style')) return;
        var node = document.createElement('style');
        node.id = 'ua-online-style';
        node.textContent = styles;
        document.head.appendChild(node);
    }

    function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
        });
    }

    function notify(message) {
        if (window.Lampa && Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show(message);
    }

    function openSource(source) {
        if (!source || !source.url) return;
        try {
            var opened = window.open(source.url, '_blank');
            if (!opened) notify('Браузер Lampa не дозволив відкрити нове вікно. Спробуйте відкрити посилання у звичайному браузері.');
        } catch (error) {
            notify('Не вдалося відкрити сайт: ' + source.title);
        }
    }

    function Catalog() {
        var self = this;
        var activeFilter = 'all';
        var html = $('<div class="ua-online">' +
            '<div class="ua-online__head"><div>' +
            '<div class="ua-online__title">Українські джерела</div>' +
            '<div class="ua-online__sub">Каталог онлайн-сайтів українською мовою</div>' +
            '</div></div>' +
            '<div class="ua-online__filters">' +
            '<div class="ua-online__filter selector active" data-filter="all">Усі</div>' +
            '<div class="ua-online__filter selector" data-filter="films">Фільми</div>' +
            '<div class="ua-online__filter selector" data-filter="serials">Серіали</div>' +
            '</div><div class="ua-online__grid"></div>' +
            '<div class="ua-online__note">Вибір джерела відкриває його сайт. Відтворення безпосередньо у штатному плеєрі Lampa буде додаватися окремо — тільки після перевірки сумісного та дозволеного способу отримання відео.</div>' +
            '</div>');

        function renderCards() {
            var grid = html.find('.ua-online__grid');
            var filtered = SOURCES.filter(function (source) {
                return activeFilter === 'all' || source.category === activeFilter;
            });

            grid.empty();

            if (!filtered.length) {
                grid.append('<div class="ua-online__empty">У цій категорії поки немає джерел</div>');
                return;
            }

            filtered.forEach(function (source) {
                var domain = source.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
                var card = $('<div class="ua-online__card selector" data-source="' + escapeHtml(source.id) + '">' +
                    '<div class="ua-online__mark">' + escapeHtml(source.mark) + '</div>' +
                    '<div class="ua-online__info">' +
                    '<div class="ua-online__name">' + escapeHtml(source.title) + '</div>' +
                    '<div class="ua-online__desc">' + escapeHtml(source.description) + '</div>' +
                    '<div class="ua-online__meta">' + escapeHtml(domain) + '</div>' +
                    '</div><div class="ua-online__arrow">›</div></div>');

                card.on('hover:enter', function () { openSource(source); });
                grid.append(card);
            });
        }

        html.on('hover:enter', '.ua-online__filter', function () {
            activeFilter = $(this).data('filter') || 'all';
            html.find('.ua-online__filter').removeClass('active');
            $(this).addClass('active');
            renderCards();
        });

        this.create = function () {
            renderCards();
            return this.render();
        };

        this.render = function () { return html; };
        this.start = function () {
            if (Lampa.Controller && Lampa.Controller.toggle) Lampa.Controller.toggle('content');
        };
        this.stop = function () {};
        this.pause = function () {};
        this.resume = function () {};
        this.empty = function () {};
        this.destroy = function () {
            html.off();
            html.find('*').off();
            html.remove();
        };
    }

    function openCatalog() {
        Lampa.Activity.push({ url: '', title: MENU_TITLE, component: COMPONENT, page: 1 });
    }

    function addMenuItem() {
        var list = $('.menu .menu__list').eq(0);
        if (!list.length || list.find('.ua-online-menu').length) return !!list.length;

        var item = $('<li class="menu__item selector ua-online-menu">' +
            '<div class="menu__ico"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
            '<path d="M4 5.5h16v10H4z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
            '<path d="M8 19h8M12 15.5V19M7 9h4M7 12h7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
            '</svg></div><div class="menu__text">' + MENU_TITLE + '</div></li>');

        item.on('hover:enter', openCatalog);
        list.append(item);
        return true;
    }

    function registerManifest() {
        if (!Lampa.Manifest) {
            console.warn('[UA Online] Lampa.Manifest is unavailable');
            return;
        }

        Lampa.Manifest.plugins = {
            type: 'video',
            onContextMenu: function (card) {
                return { title: 'Переглянути через UA Online' };
            },
            onContextLauch: function (card) {
                Lampa.Activity.push({
                    url: '',
                    title: 'UA Online — ' + (card.title || card.name || 'Перегляд'),
                    component: COMPONENT,
                    page: 1,
                    movie: card
                });
            }
        };
    }

    function init() {
        if (!window.Lampa || !Lampa.Component || !Lampa.Activity) return;

        addStyle();
        registerManifest();
        if (!Lampa.Component.get || !Lampa.Component.get(COMPONENT)) {
            Lampa.Component.add(COMPONENT, Catalog);
        }

        // Меню може з'явитися трохи пізніше за appready — повторюємо перевірку,
        // але завершуємо її одразу після успішного додавання пункту.
        if (!addMenuItem()) {
            var attempts = 0;
            var menuTimer = setInterval(function () {
                attempts++;
                if (addMenuItem() || attempts >= 40) clearInterval(menuTimer);
            }, 250);
        }

        console.log('[UA Online] initialized 0.3.0');
    }

    function boot() {
        if (!window.Lampa || !Lampa.Component || !Lampa.Activity) return false;
        init();
        return true;
    }

    if (window.appready) {
        boot();
    } else if (window.Lampa && Lampa.Listener && Lampa.Listener.follow) {
        Lampa.Listener.follow('app', function (event) {
            if (event.type === 'ready') boot();
        });
    } else {
        var attempts = 0;
        var bootTimer = setInterval(function () {
            attempts++;
            if (boot() || attempts >= 40) clearInterval(bootTimer);
        }, 250);
    }
})();
