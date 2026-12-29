/*
 * UA Online — каталог українських онлайн-джерел для Lampa
 * Версія 0.1.0
 *
 * Самостійний плагін. Не використовує код або серверну частину Z01/Lampac.
 * Поточний режим: відкриття офіційних сторінок джерел.
 * Пряме відтворення доступне лише після окремої перевірки API/потоків кожного джерела.
 */
(function () {
    'use strict';

    if (window.ua_online_plugin_ready) return;
    window.ua_online_plugin_ready = true;

    var COMPONENT = 'ua_online_catalog';
    var MENU_TITLE = 'UA Online';

    var SOURCES = [
        {
            id: 'uaflix',
            title: 'UAFlix',
            url: 'https://uaflix.org/',
            category: 'films',
            description: 'Український каталог фільмів і серіалів',
            mark: 'UA',
            status: 'Сайт'
        },
        {
            id: 'uaserials',
            title: 'UASerials',
            url: 'https://uaserials.ax/',
            category: 'serials',
            description: 'Серіали українською мовою',
            mark: 'SER',
            status: 'Сайт'
        },
        {
            id: 'eneyida',
            title: 'Енеїда',
            url: 'https://eneyida.tv/',
            category: 'films',
            description: 'Фільми, серіали та мультфільми',
            mark: 'EN',
            status: 'Сайт'
        },
        {
            id: 'uafilm',
            title: 'UAFilm',
            url: 'https://uafilm.me/',
            category: 'films',
            description: 'Український онлайн-каталог',
            mark: 'UA',
            status: 'Сайт'
        },
        {
            id: 'uamovie',
            title: 'UA.movie',
            url: 'https://ua.movie/',
            category: 'films',
            description: 'Україномовний кінокаталог',
            mark: 'MOV',
            status: 'Сайт'
        },
        {
            id: 'uakino',
            title: 'UAKino',
            url: 'https://uakino.me/',
            category: 'films',
            description: 'Фільми та серіали українською',
            mark: 'KINO',
            status: 'Сайт'
        }
    ];

    var style = [
        '.ua-online{padding:1.5em 3em 4em; color:var(--color-text);}',
        '.ua-online__head{display:flex;align-items:center;justify-content:space-between;margin-bottom:1.6em;}',
        '.ua-online__title{font-size:2.1em;font-weight:700;letter-spacing:.01em;}',
        '.ua-online__sub{font-size:1em;opacity:.58;margin-top:.35em;}',
        '.ua-online__filters{display:flex;flex-wrap:wrap;gap:.65em;margin:1.2em 0 1.7em;}',
        '.ua-online__filter{padding:.65em 1.15em;border-radius:2em;background:rgba(255,255,255,.07);font-size:1em;}',
        '.ua-online__filter.focus,.ua-online__card.focus{background:rgba(255,255,255,.16);}',
        '.ua-online__filter.active{background:rgba(255,255,255,.19);}',
        '.ua-online__grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(18em,1fr));gap:1em;}',
        '.ua-online__card{display:flex;align-items:center;gap:1em;min-height:7.2em;padding:1.05em 1.2em;border-radius:.8em;',
        'background:linear-gradient(135deg,rgba(255,255,255,.105),rgba(255,255,255,.035));',
        'border:1px solid rgba(255,255,255,.055);transition:background .15s ease;}',
        '.ua-online__mark{width:3.5em;height:3.5em;flex:0 0 3.5em;display:flex;align-items:center;justify-content:center;',
        'border-radius:.65em;background:rgba(255,255,255,.12);font-size:.92em;font-weight:800;letter-spacing:.04em;}',
        '.ua-online__info{min-width:0;flex:1;}',
        '.ua-online__name{font-size:1.18em;font-weight:700;margin-bottom:.35em;}',
        '.ua-online__desc{font-size:.88em;opacity:.62;line-height:1.35;}',
        '.ua-online__meta{font-size:.76em;opacity:.42;margin-top:.55em;}',
        '.ua-online__arrow{font-size:1.45em;opacity:.48;padding-left:.3em;}',
        '.ua-online__note{margin-top:1.7em;padding:1em 1.2em;border-radius:.65em;',
        'background:rgba(255,255,255,.045);font-size:.88em;line-height:1.5;opacity:.72;}',
        '.ua-online__empty{padding:2em;opacity:.55;text-align:center;}',
        '@media(max-width: 700px){.ua-online{padding:1em 1.2em 3em}.ua-online__grid{grid-template-columns:1fr}}'
    ].join('');

    function addStyle() {
        if (document.getElementById('ua-online-style')) return;
        var node = document.createElement('style');
        node.id = 'ua-online-style';
        node.textContent = style;
        document.head.appendChild(node);
    }

    function escapeHtml(value) {
        return String(value || '').replace(/[&<>"']/g, function (char) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[char];
        });
    }

    function openSource(source) {
        if (!source || !source.url) return;

        // Відкриваємо саме сайт джерела. Плагін не підміняє це запуском фальшивого потоку.
        try {
            var opened = window.open(source.url, '_blank');
            if (!opened && Lampa.Noty && Lampa.Noty.show) {
                Lampa.Noty.show('Не вдалося відкрити сайт у цьому середовищі Lampa');
            }
        } catch (error) {
            if (Lampa.Noty && Lampa.Noty.show) {
                Lampa.Noty.show('Помилка відкриття сайту');
            }
        }
    }

    function Catalog(object) {
        var self = this;
        var activeFilter = 'all';
        var html = $('<div class="ua-online"><div class="ua-online__head">' +
            '<div><div class="ua-online__title">Українські джерела</div>' +
            '<div class="ua-online__sub">Онлайн-каталоги українською мовою</div></div></div>' +
            '<div class="ua-online__filters">' +
            '<div class="ua-online__filter selector active" data-filter="all">Усі</div>' +
            '<div class="ua-online__filter selector" data-filter="films">Фільми</div>' +
            '<div class="ua-online__filter selector" data-filter="serials">Серіали</div>' +
            '</div><div class="ua-online__grid"></div>' +
            '<div class="ua-online__note">Зараз доступне відкриття сторінок джерел. Відтворення у штатному плеєрі Lampa буде додаватися окремо — лише для джерел, де підтверджено сумісний і дозволений спосіб отримання відеопотоку.</div>' +
            '</div>');

        function renderCards() {
            var grid = html.find('.ua-online__grid');
            var filtered = SOURCES.filter(function (source) {
                return activeFilter === 'all' || source.category === activeFilter;
            });

            grid.empty();

            if (!filtered.length) {
                grid.append('<div class="ua-online__empty">Джерел у цій категорії поки немає</div>');
                return;
            }

            filtered.forEach(function (source) {
                var card = $('<div class="ua-online__card selector" data-source="' +
                    escapeHtml(source.id) + '">' +
                    '<div class="ua-online__mark">' + escapeHtml(source.mark) + '</div>' +
                    '<div class="ua-online__info">' +
                    '<div class="ua-online__name">' + escapeHtml(source.title) + '</div>' +
                    '<div class="ua-online__desc">' + escapeHtml(source.description) + '</div>' +
                    '<div class="ua-online__meta">' + escapeHtml(source.status) + ' · ' +
                    escapeHtml(source.url.replace(/^https?:\\/\\//, '').replace(/\\/$/, '')) + '</div>' +
                    '</div><div class="ua-online__arrow">›</div></div>');

                card.on('hover:enter', function () {
                    openSource(source);
                });

                grid.append(card);
            });
        }

        html.find('.ua-online__filter').on('hover:enter', function () {
            activeFilter = $(this).data('filter');
            html.find('.ua-online__filter').removeClass('active');
            $(this).addClass('active');
            renderCards();
        });

        this.create = function () {
            renderCards();
            return this.render();
        };

        this.render = function () {
            return html;
        };

        this.start = function () {
            if (Lampa.Controller && Lampa.Controller.toggle) {
                Lampa.Controller.toggle('content');
            }
        };

        this.stop = function () {};

        this.pause = function () {};

        this.resume = function () {};

        this.destroy = function () {
            html.find('*').off();
            html.remove();
        };

        this.empty = function () {};
    }

    function openCatalog() {
        Lampa.Activity.push({
            url: '',
            title: MENU_TITLE,
            component: COMPONENT,
            page: 1
        });
    }

    function addMenuItem() {
        if ($('.menu .menu__list .ua-online-menu').length) return;

        var item = $('<li class="menu__item selector ua-online-menu">' +
            '<div class="menu__ico"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
            '<path d="M4 5.5h16v10H4z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
            '<path d="M8 19h8M12 15.5V19M7 9h4M7 12h7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
            '</svg></div><div class="menu__text">' + MENU_TITLE + '</div></li>');

        item.on('hover:enter', openCatalog);
        $('.menu .menu__list').eq(0).append(item);
    }

    function init() {
        if (!window.Lampa || !Lampa.Component || !Lampa.Activity) return;

        addStyle();
        Lampa.Component.add(COMPONENT, Catalog);
        addMenuItem();

        console.log('[UA Online] initialized 0.1.0');
    }

    if (window.appready) {
        init();
    } else if (window.Lampa && Lampa.Listener && Lampa.Listener.follow) {
        Lampa.Listener.follow('app', function (event) {
            if (event.type === 'ready') init();
        });
    } else {
        var attempts = 0;
        var timer = setInterval(function () {
            attempts++;
            if (window.appready && window.Lampa) {
                clearInterval(timer);
                init();
            } else if (attempts > 40) {
                clearInterval(timer);
                console.warn('[UA Online] Lampa was not ready; plugin was not initialized');
            }
        }, 250);
    }
})();
