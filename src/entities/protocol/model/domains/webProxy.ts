import type { Protocol } from '../types';

export const WEB_PROXY_PROTOCOLS: ReadonlyArray<Protocol> = [
  {
    slug: 'http',
    name: 'HTTP',
    fullName: 'Hypertext Transfer Protocol (HTTP/1.1, HTTP/2, HTTP/3)',
    domain: 'web-proxy',
    category: 'Application',
    osiLayer: 'L7',
    transport: 'TCP (HTTP/1.1, HTTP/2) / QUIC поверх UDP (HTTP/3)',
    defaultPort: '80 (TCP)',
    shortDescription:
      'Базовый прикладной протокол веба и API по модели «запрос — ответ» с методами, заголовками, кодами статусов и гибким кэшированием.',
    purpose:
      'HTTP определяет единый универсальный язык, на котором браузеры, мобильные приложения и микросервисы запрашивают веб-страницы, JSON-данные, изображения и файлы. Он эволюционировал от текстового HTTP/1.1 (по одному запросу на поток) к бинарному мультиплексированному HTTP/2 и HTTP/3 поверх QUIC без HoL-блокировки.',
    keyFacts: [
      'Без сохранения состояния (stateless): каждый запрос самодостаточен, а сессии реализуются поверх через заголовки `Cookie` или `Authorization`.',
      'Основные методы: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, `OPTIONS`; коды ответов: `2xx` успех, `3xx` редирект, `4xx` ошибка клиента, `5xx` ошибка сервера.',
      'Поддерживает постоянные соединения (Keep-Alive), сжатие (gzip/Brotli), кэширование (`ETag`, `Cache-Control`) и согласование контента.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Разрешение имени (DNS) и установка транспорта',
        direction: 'Клиент → Сервер',
        packetOrMessage: 'DNS Query → TCP 3-Way Handshake (:80) или QUIC',
        technicalDetail:
          'Браузер узнаёт IP-адрес сервера по DNS и открывает TCP-соединение (или переиспользует уже открытое Keep-Alive соединение из пула).',
        whyItWorksThisWay:
          'Переиспользование соединений экономит целые раунд-трипы (RTT) при загрузке десятков ресурсов одной страницы.',
      },
      {
        stepNumber: 2,
        title: 'Формирование и отправка HTTP-запроса',
        direction: 'Клиент → Сервер',
        packetOrMessage: 'GET /api/protocols HTTP/1.1 | Host, Accept, User-Agent, Cookie',
        technicalDetail:
          'Клиент отправляет стартовую строку (метод, URI, версию), набор заголовков (включая обязательный `Host`) и опциональное тело (например, JSON для POST).',
        whyItWorksThisWay:
          'Заголовок `Host` позволяет одному серверу с одним IP-адресом обслуживать сотни разных сайтов (виртуальный хостинг).',
      },
      {
        stepNumber: 3,
        title: 'Обработка запроса и проверка кэша на сервере',
        direction: 'Веб-сервер / Приложение',
        packetOrMessage: 'Маршрутизация URI → проверка If-None-Match (ETag)',
        technicalDetail:
          'Сервер разбирает путь, проверяет авторизацию и, если у клиента уже есть актуальная версия ресурса (совпал `ETag`), готовит короткий ответ `304 Not Modified`.',
        whyItWorksThisWay:
          'Условные запросы экономят трафик и ускоряют повторные загрузки страниц.',
      },
      {
        stepNumber: 4,
        title: 'Отправка HTTP-ответа со статус-кодом и телом',
        direction: 'Сервер → Клиент',
        packetOrMessage: 'HTTP/1.1 200 OK | Content-Type, Content-Encoding: br, Cache-Control',
        technicalDetail:
          'Сервер возвращает статус-код, метаданные (формат, сжатие, правила кэширования) и тело ответа (HTML, JSON или поток чанков `chunked`).',
        whyItWorksThisWay:
          'Чёткое разделение метаданных (заголовки) и полезной нагрузки (тело) позволяет прокси, CDN и браузерам обрабатывать ответы единообразно.',
      },
      {
        stepNumber: 5,
        title: 'Мультиплексирование и удержание соединения',
        direction: 'Клиент ↔ Сервер',
        packetOrMessage: 'HTTP/2 Frames (HPACK) / HTTP/3 Streams (QPACK)',
        technicalDetail:
          'В HTTP/2 и HTTP/3 заголовки сжимаются, а десятки параллельных запросов идут по одному соединению одновременно, после чего канал остаётся открытым для новых запросов.',
        whyItWorksThisWay:
          'Устраняет накладные расходы открытия множества TCP-соединений и ускоряет загрузку современных насыщенных веб-приложений.',
      },
    ],
    dependsOn: ['tcp', 'quic', 'dns', 'ip', 'ipv6'],
    usedBy: ['https', 'websocket', 'http-proxy', 'reverse-proxy', 'captive-portal', 'doh'],
    security: {
      summary:
        'Чистый (незашифрованный) HTTP полностью открыт для прослушивания и подмены на любом промежуточном узле.',
      vulnerabilities: [
        'Перехват паролей, cookie-сессий, токенов авторизации и личных данных в открытом виде (MITM).',
        'Инъекция рекламы или вредоносного JavaScript провайдером или злоумышленником в публичном Wi-Fi.',
        'Атаки HTTP Request Smuggling при несогласованном парсинге `Content-Length` и `Transfer-Encoding` между прокси и бэкендом.',
      ],
      mitigationsOrSuccessors: [
        'Повсеместный переход на **HTTPS** (HTTP поверх TLS/QUIC) и принудительный заголовок `Strict-Transport-Security` (HSTS).',
        'Использование HTTP/2 и HTTP/3 (строгое бинарное кадрирование вместо текстового парсинга) для защиты от Request Smuggling.',
      ],
    },
  },
  {
    slug: 'https',
    name: 'HTTPS',
    fullName: 'Hypertext Transfer Protocol Secure (HTTP over TLS / QUIC)',
    domain: 'web-proxy',
    category: 'Security',
    osiLayer: 'L7',
    transport: 'TLS поверх TCP (HTTP/1.1, HTTP/2) или QUIC поверх UDP (HTTP/3)',
    defaultPort: '443 (TCP / UDP)',
    shortDescription:
      'Защищённый стандарт современного веба: объединяет HTTP с шифрованием TLS/QUIC для конфиденциальности, целостности и проверки подлинности сервера.',
    purpose:
      'Открытый HTTP позволяет любому узлу между вами и сайтом читать пароли и подменять страницы. HTTPS помещает HTTP-трафик внутрь криптографического канала TLS 1.3 (или QUIC), гарантируя три вещи: трафик зашифрован от прослушивания, не может быть незаметно изменён в пути, а сертификат доказывает, что вы общаетесь именно с нужным доменом.',
    keyFacts: [
      'Является обязательным условием для современных веб-API (Service Workers, WebRTC, Geolocation, HTTP/2 в браузерах, HTTP/3).',
      'Расширение ALPN внутри TLS Handshake позволяет сразу выбрать версию протокола (`h2` или `http/1.1`) без лишнего RTT.',
      'Заголовок HSTS (`Strict-Transport-Security`) запрещает браузеру даже пытаться открывать сайт по открытому HTTP.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'DNS-разрешение и выбор транспорта (TCP или QUIC)',
        direction: 'Браузер → Сервер',
        packetOrMessage: 'DNS A/AAAA/HTTPS RR → TCP :443 (или QUIC UDP :443)',
        technicalDetail:
          'Браузер получает IP-адрес сервера (и опционально DNS-запись `HTTPS`, подсказывающую поддержку HTTP/3) и открывает соединение на порт 443.',
        whyItWorksThisWay:
          'Знание о поддержке HTTP/3 заранее из DNS позволяет браузеру сразу стартовать быстрый QUIC без предварительного перехода по TCP.',
      },
      {
        stepNumber: 2,
        title: 'TLS Handshake с SNI и ALPN',
        direction: 'Браузер ↔ Сервер',
        packetOrMessage: 'ClientHello (SNI: site.example, ALPN: h2, KeyShare) → ServerHello',
        technicalDetail:
          'Клиент передаёт желаемое имя домена (SNI), список поддерживаемых версий HTTP (ALPN) и долю эфемерного ключа ECDHE; сервер отвечает выбранным шифром и своим сертификатом.',
        whyItWorksThisWay:
          'SNI позволяет одному серверу (или Reverse Proxy) выбрать правильный TLS-сертификат из сотен размещённых на одном IP доменов.',
      },
      {
        stepNumber: 3,
        title: 'Валидация сертификата X.509 по цепочке CA',
        direction: 'Браузер (локальная проверка)',
        packetOrMessage: 'Проверка подписи CA, срока действия, домена (SAN) и отзыва',
        technicalDetail:
          'Браузер проверяет, что сертификат выдан доверенным удостоверяющим центром (CA), не просрочен, соответствует домену в адресной строке и подписан живым сервером.',
        whyItWorksThisWay:
          'Без проверки сертификата шифрование было бы бесполезно: вы бы просто шифровали данные для злоумышленника-посредника.',
      },
      {
        stepNumber: 4,
        title: 'Зашифрованный обмен HTTP-запросами и ответами',
        direction: 'Браузер ↔ Сервер',
        packetOrMessage: 'AEAD-шифрованные кадры HTTP/2 или HTTP/3 (GET/POST, Headers, Body)',
        technicalDetail:
          'Весь HTTP — URL-путь, query-параметры, заголовки, cookies и тело — передаётся внутри симметрично зашифрованного туннеля (AES-GCM / ChaCha20).',
        whyItWorksThisWay:
          'Даже зная домен сайта, посредник не видит, какие именно страницы вы открываете и какие данные отправляете.',
      },
      {
        stepNumber: 5,
        title: 'Закрепление политики безопасности и кэширование сессии',
        direction: 'Сервер → Браузер',
        packetOrMessage: 'Strict-Transport-Security (HSTS) + Alt-Svc (h3=":443") + Session Ticket',
        technicalDetail:
          'Сервер присылает политику HSTS, подсказку о доступности HTTP/3 и TLS Session Ticket для мгновенного возобновления соединения при следующем визите.',
        whyItWorksThisWay:
          'Защищает от атак SSL Stripping при будущих визитах и ускоряет повторные подключения.',
      },
    ],
    dependsOn: ['http', 'tls-ssl', 'tcp', 'quic', 'dns'],
    usedBy: ['doh', 'websocket', 'webrtc', 'reverse-proxy', 'captive-portal'],
    security: {
      summary:
        'HTTPS — золотой стандарт защиты веб-трафика, но его надёжность зависит от корректной конфигурации TLS и браузерных политик.',
      vulnerabilities: [
        'SSL Stripping — перехват самого первого визита по `http://` до получения HSTS.',
        'Утечка имени домена в открытом расширении SNI (до внедрения ECH — Encrypted Client Hello).',
        'Устаревшие версии TLS 1.0/1.1, слабые шифры или скомпрометированные/поддельные корпоративные корневые сертификаты.',
      ],
      mitigationsOrSuccessors: [
        'Использование TLS 1.3 (с обязательным Forward Secrecy), включение HSTS Preload и современных заголовков безопасности (CSP, Secure Cookies).',
        'Внедрение Encrypted Client Hello (ECH) совместно с DoH для скрытия даже имени домена от внешнего наблюдателя.',
      ],
    },
  },
  {
    slug: 'websocket',
    name: 'WebSocket',
    fullName: 'WebSocket Protocol (RFC 6455 — ws:// / wss://)',
    domain: 'web-proxy',
    category: 'Application',
    osiLayer: 'L7',
    transport: 'TCP (поверх HTTP Upgrade; для wss:// — поверх TLS)',
    defaultPort: '80 (ws) / 443 (wss) TCP',
    shortDescription:
      'Полнодуплексный протокол постоянного двустороннего обмена сообщениями между браузером и сервером поверх одного TCP-соединения.',
    purpose:
      'В классическом HTTP инициатором всегда выступает клиент — сервер не может сам «толкнуть» обновление в браузер без костылей вроде частого опроса (polling). WebSocket решает задачу мгновенного двустороннего обмена в реальном времени (чаты, биржевые котировки, онлайн-игры, сигнализация WebRTC) с минимальными накладными расходами (2–14 байт на кадр).',
    keyFacts: [
      'Начинается как обычный HTTP-запрос с заголовком `Upgrade: websocket`, поэтому легко проходит через корпоративные фаерволы и прокси на портах 80/443.',
      'После переключения (`101 Switching Protocols`) HTTP исчезает, и стороны шлют лёгкие бинарные или текстовые фреймы в обоих направлениях одновременно.',
      'Имеет встроенные управляющие фреймы `Ping`/`Pong` (Keep-Alive) и `Close` для чистого разрыва сессии.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'HTTP Upgrade Handshake (запрос переключения)',
        direction: 'Браузер → Сервер',
        packetOrMessage: 'GET /chat HTTP/1.1 | Upgrade: websocket | Sec-WebSocket-Key',
        technicalDetail:
          'Клиент отправляет стандартный HTTP GET-запрос с заголовками `Connection: Upgrade`, `Upgrade: websocket` и случайным base64-ключом `Sec-WebSocket-Key`.',
        whyItWorksThisWay:
          'Старт поверх HTTP гарантирует совместимость с существующей веб-инфраструктурой (Reverse Proxy, балансировщики, порты 80/443).',
      },
      {
        stepNumber: 2,
        title: 'Подтверждение переключения протокола',
        direction: 'Сервер → Браузер',
        packetOrMessage: 'HTTP/1.1 101 Switching Protocols | Sec-WebSocket-Accept',
        technicalDetail:
          'Сервер объединяет ключ клиента со стандартным GUID, вычисляет SHA-1/Base64 в `Sec-WebSocket-Accept` и возвращает статус `101`.',
        whyItWorksThisWay:
          'Доказывает, что сервер действительно понимает WebSocket, а не вернул кэшированный ответ обычного HTTP-прокси.',
      },
      {
        stepNumber: 3,
        title: 'Двусторонний обмен лёгкими кадрами (Frames)',
        direction: 'Браузер ↔ Сервер',
        packetOrMessage: 'WS Frame [FIN | Opcode (Text/Binary) | Mask | Length | Payload]',
        technicalDetail:
          'Обе стороны в любой момент отправляют текстовые (UTF-8, например JSON) или бинарные сообщения без повторения огромных HTTP-заголовков. Кадры от клиента обязательно маскируются 4-байтной маской.',
        whyItWorksThisWay:
          'Маскирование клиентских кадров защищает устаревшие прозрачные HTTP-прокси от атаки отравления кэша (Cache Poisoning).',
      },
      {
        stepNumber: 4,
        title: 'Контроль живучести канала (Ping / Pong)',
        direction: 'Сервер ↔ Браузер',
        packetOrMessage: 'Opcode 0x9 (Ping) → Opcode 0xA (Pong)',
        technicalDetail:
          'Сервер или клиент периодически отправляют служебный кадр `Ping` и ждут `Pong`, чтобы вовремя обнаружить «подвисшее» соединение и не дать NAT/прокси закрыть его по простою.',
        whyItWorksThisWay:
          'TCP сам по себе может часами не замечать тихого обрыва на стороне клиента, если не отправляются данные.',
      },
      {
        stepNumber: 5,
        title: 'Корректное завершение (Close Handshake)',
        direction: 'Браузер ↔ Сервер',
        packetOrMessage: 'Opcode 0x8 (Close, status 1000 Normal Closure) → ответный Close',
        technicalDetail:
          'Одна сторона посылает кадр `Close` с кодом причины, вторая подтверждает встречным `Close`, после чего закрывается базовое TCP-соединение.',
        whyItWorksThisWay:
          'Позволяет клиентскому коду отличить штатное завершение от аварийного обрыва и при необходимости запустить автопереподключение.',
      },
    ],
    dependsOn: ['http', 'https', 'tls-ssl', 'tcp'],
    usedBy: ['webrtc', 'reverse-proxy'],
    security: {
      summary:
        'WebSocket не подпадает под политику Same-Origin Policy (CORS) так же строго, как XHR/Fetch, поэтому требует явной защиты от CSWSH.',
      vulnerabilities: [
        'Cross-Site WebSocket Hijacking (CSWSH) — сторонний сайт может открыть `wss://` к вашему серверу с браузерными cookies, если сервер не проверяет заголовок `Origin`.',
        'Незашифрованный `ws://` уязвим к перехвату и часто ломается прозрачными прокси.',
        'Исчерпание памяти/дескрипторов сервера большим числом долгоживущих соединений и огромными фреймами.',
      ],
      mitigationsOrSuccessors: [
        'Всегда использовать только шифрованный `wss://` (поверх TLS), строго проверять заголовок `Origin` и применять токены авторизации.',
        'Настраивать лимиты максимального размера кадра, rate-limiting сообщений и таймауты Ping/Pong.',
      ],
    },
  },
  {
    slug: 'http-proxy',
    name: 'HTTP Proxy',
    fullName: 'HTTP Forward Proxy & CONNECT Tunneling',
    domain: 'web-proxy',
    category: 'Application',
    osiLayer: 'L7',
    transport: 'TCP',
    defaultPort: '8080 / 3128 (TCP)',
    shortDescription:
      'Прямой прокси-сервер прикладного уровня, пересылающий HTTP-запросы от имени клиента и создающий сквозные TCP-туннели для HTTPS через метод CONNECT.',
    purpose:
      'В корпоративных сетях и при обходе сетевых ограничений клиентам часто не разрешают прямой выход в интернет. HTTP Proxy выступает единой точкой выхода: принимает запросы от браузеров, может проверять авторизацию, кэшировать популярные файлы, фильтровать нежелательные домены и скрывать внутренние IP-адреса сотрудников.',
    keyFacts: [
      'Для обычного HTTP клиент отправляет прокси полный URL (`GET http://example.com/page`), поэтому прокси видит и может кэшировать весь трафик.',
      'Для HTTPS клиент использует метод `HTTP CONNECT host:443`, прося прокси просто пробросить «слепой» TCP-туннель к целевому серверу.',
      'Настраивается в ОС/браузере вручную или автоматически через скрипт PAC / WPAD.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Подключение клиента к прокси-серверу',
        direction: 'Клиент → HTTP Proxy',
        packetOrMessage: 'TCP Handshake на адрес прокси (например, proxy.corp:3128)',
        technicalDetail:
          'Вместо подключения к целевому сайту браузер открывает TCP-соединение непосредственно к настроенному прокси-серверу.',
        whyItWorksThisWay:
          'Клиенту в изолированной сети даже не нужен прямой DNS или маршрут в интернет — их выполнит сам прокси.',
      },
      {
        stepNumber: 2,
        title: 'Аутентификация клиента (при необходимости)',
        direction: 'HTTP Proxy ↔ Клиент',
        packetOrMessage: '407 Proxy Authentication Required → Proxy-Authorization',
        technicalDetail:
          'Если прокси требует вход, он возвращает код `407`, а клиент повторяет запрос с учётными данными в заголовке `Proxy-Authorization`.',
        whyItWorksThisWay:
          'Отдельный заголовок `Proxy-Authorization` не конфликтует с заголовком `Authorization`, предназначенным для конечного веб-сайта.',
      },
      {
        stepNumber: 3,
        title: 'Пересылка HTTP или открытие туннеля CONNECT для HTTPS',
        direction: 'Клиент → HTTP Proxy → Целевой сервер',
        packetOrMessage: 'CONNECT api.example.com:443 HTTP/1.1 → 200 Connection Established',
        technicalDetail:
          'Для HTTP прокси сам делает запрос к сайту (или отдаёт ответ из кэша). Для HTTPS клиент шлёт `CONNECT`, прокси открывает TCP-сокет до сайта и отвечает `200 Connection Established`.',
        whyItWorksThisWay:
          'Метод CONNECT позволяет безопасно пропустить сквозной TLS-трафик: клиент выполняет TLS Handshake напрямую с сайтом, не раскрывая содержимое прокси.',
      },
      {
        stepNumber: 4,
        title: 'Двусторонняя ретрансляция потока данных',
        direction: 'Клиент ↔ HTTP Proxy ↔ Целевой сервер',
        packetOrMessage: 'TLS Handshake + HTTPS внутри туннеля CONNECT',
        technicalDetail:
          'Прокси пересылает байты между двумя TCP-сокетами (клиент ↔ прокси и прокси ↔ сервер), подставляя целевому сайту свой внешний IP-адрес.',
        whyItWorksThisWay:
          'Конечный сайт видит IP прокси-сервера, а сквозное шифрование TLS между клиентом и сайтом остаётся нетронутым.',
      },
      {
        stepNumber: 5,
        title: 'Логирование, фильтрация и закрытие сессии',
        direction: 'HTTP Proxy',
        packetOrMessage: 'Access Log (домен из CONNECT, объём байт) + закрытие сокетов',
        technicalDetail:
          'Прокси фиксирует домен, время и объём трафика (в корпоративных средах — проверяет списки разрешённых доменов) и закрывает оба сокета по окончании сессии.',
        whyItWorksThisWay:
          'Даёт администраторам видимость и контроль политики доступа на границе корпоративной сети.',
      },
    ],
    dependsOn: ['http', 'tcp', 'dns'],
    usedBy: ['http', 'https'],
    security: {
      summary:
        'Обычный HTTP Proxy видит все посещаемые домены (и полное содержимое незашифрованного HTTP), а сам участок «клиент ↔ прокси» по умолчанию не зашифрован.',
      vulnerabilities: [
        'Утечка пароля `Proxy-Authorization: Basic` при открытом соединении с удалённым прокси.',
        'Корпоративная TLS-инспекция (MITM-прокси с подменой корневого CA) лишает пользователя сквозной приватности.',
        'Open Proxy — неверно настроенный публичный прокси без пароля злоумышленники используют для спама, атак и сокрытия следов.',
      ],
      mitigationsOrSuccessors: [
        'Использовать **HTTPS Proxy** (соединение до самого прокси защищено TLS) или **SOCKS5 / VPN** для проксирования любых протоколов, включая UDP.',
        'Для защиты личного канала поверх недоверенной сети вместо прокси лучше применять полноценный VPN (WireGuard).',
      ],
    },
  },
  {
    slug: 'socks5',
    name: 'SOCKS5',
    fullName: 'Socket Secure version 5 (RFC 1928)',
    domain: 'web-proxy',
    category: 'Application',
    osiLayer: 'L5',
    osiContext: 'Сеансовый уровень L5 — универсальный прокси ниже прикладных протоколов',
    transport: 'TCP (управление и туннель) + поддержка UDP Associate',
    defaultPort: '1080 (TCP / UDP)',
    shortDescription:
      'Универсальный низкоуровневый прокси-протокол, способный прозрачно ретранслировать любой TCP- и UDP-трафик без привязки к HTTP.',
    purpose:
      'HTTP Proxy ориентирован на веб-трафик и понимает HTTP-заголовки, но плохо подходит для почтовых клиентов, SSH, мессенджеров, игр и UDP-трафика. SOCKS5 работает ниже — на сеансовом уровне (L5): ему всё равно, какой протокол идёт внутри, он просто открывает нужное TCP- или UDP-соединение от своего имени и пересылает сырые байты.',
    keyFacts: [
      'Не интерпретирует и не модифицирует HTTP-заголовки (в отличие от HTTP Proxy не добавляет `X-Forwarded-For`).',
      'Поддерживает удалённое разрешение DNS на стороне прокси (предотвращает DNS-утечки на клиенте), IPv4, IPv6 и ретрансляцию UDP (`UDP ASSOCIATE`).',
      'Часто поднимается «на лету» командой `ssh -D 1080` (динамический проброс портов поверх зашифрованного SSH-туннеля).',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Приветствие и согласование метода аутентификации',
        direction: 'Клиент → SOCKS5-сервер',
        packetOrMessage: '[VER=0x05 | NMETHODS | METHODS (0x00 NoAuth, 0x02 User/Pass)]',
        technicalDetail:
          'Клиент подключается к порту 1080 по TCP и отправляет бинарный список поддерживаемых способов авторизации.',
        whyItWorksThisWay:
          'Компактный бинарный обмен требует минимальных накладных расходов и не зависит от текстового формата HTTP.',
      },
      {
        stepNumber: 2,
        title: 'Выбор метода и проверка учётных данных',
        direction: 'SOCKS5-сервер ↔ Клиент',
        packetOrMessage: 'Server: [0x05 | 0x02] → Client: [Username | Password] → Status 0x00',
        technicalDetail:
          'Сервер выбирает метод (например, логин/пароль или GSSAPI) и проверяет права клиента.',
        whyItWorksThisWay:
          'Изолирует доступ к прокси от посторонних сканеров интернета.',
      },
      {
        stepNumber: 3,
        title: 'Запрос целевого адреса и команды (CONNECT / UDP ASSOCIATE)',
        direction: 'Клиент → SOCKS5-сервер',
        packetOrMessage: '[0x05 | CMD=CONNECT(0x01) | ATYP=Domain(0x03) | host | port]',
        technicalDetail:
          'Клиент запрашивает команду `CONNECT` (TCP), `BIND` (входящее соединение) или `UDP ASSOCIATE` и передаёт целевой IPv4, IPv6 или доменное имя.',
        whyItWorksThisWay:
          'Передача доменного имени (`ATYP=0x03`, т. н. `socks5h`) позволяет выполнить DNS-запрос на стороне сервера, скрывая домены от локального провайдера.',
      },
      {
        stepNumber: 4,
        title: 'Установка исходящего соединения прокси-сервером',
        direction: 'SOCKS5-сервер → Целевой сервер',
        packetOrMessage: 'TCP Handshake к цели → ответ клиенту [0x05 | REP=0x00 Succeeded]',
        technicalDetail:
          'SOCKS5-сервер сам разрешает домен (если передано имя), соединяется с конечным хостом и сообщает клиенту об успехе и выделенном адресе привязки.',
        whyItWorksThisWay:
          'Конечный сервер видит исключительно IP-адрес SOCKS5-прокси.',
      },
      {
        stepNumber: 5,
        title: 'Прозрачная ретрансляция произвольного трафика',
        direction: 'Клиент ↔ SOCKS5-сервер ↔ Целевой сервер',
        packetOrMessage: 'Сырой поток байт (HTTPS, SSH, SMTP, игры, UDP-дейтаграммы)',
        technicalDetail:
          'После успешного ответа протокол SOCKS5 отходит в сторону и двусторонне пересылает все байты без какого-либо вмешательства.',
        whyItWorksThisWay:
          'Обеспечивает универсальность: любой сетевой протокол работает через SOCKS5 без модификации.',
      },
    ],
    dependsOn: ['tcp', 'udp', 'ip', 'ipv6'],
    usedBy: ['http', 'https', 'ssh', 'ftp'],
    security: {
      summary:
        'Сам протокол SOCKS5 НЕ шифрует трафик между клиентом и прокси — его аутентификация логином/паролем передаётся в открытом виде.',
      vulnerabilities: [
        'Перехват логина/пароля SOCKS5 и незашифрованного трафика на участке «клиент ↔ прокси».',
        'DNS Leak — если клиент использует `socks5://` вместо `socks5h://`, DNS-запросы идут мимо прокси напрямую к провайдеру.',
        'Опасность открытых SOCKS5-прокси без аутентификации (злоупотребление ботнетами).',
      ],
      mitigationsOrSuccessors: [
        'Всегда оборачивать SOCKS5 в зашифрованный транспорт (например, `ssh -D` или TLS-туннель) и использовать `socks5h` для удалённого DNS.',
        'Для шифрования всего трафика операционной системы на уровне L3 использовать VPN (WireGuard / IPsec).',
      ],
    },
  },
  {
    slug: 'reverse-proxy',
    name: 'Reverse Proxy',
    fullName: 'Reverse Proxy Server (Nginx / Envoy / HAProxy / CDN Edge)',
    domain: 'web-proxy',
    category: 'Application',
    osiLayer: 'L7',
    transport: 'TCP / QUIC (HTTP/1.1, HTTP/2, HTTP/3, WebSocket)',
    defaultPort: '80 / 443 (TCP / UDP)',
    shortDescription:
      'Сервер-посредник перед бэкенд-инфраструктурой, который принимает клиентские запросы, завершает TLS, балансирует нагрузку, кэширует и защищает сервисы.',
    purpose:
      'Современные веб-приложения редко выставляют процессы Node.js, Python или Go напрямую в интернет. Reverse Proxy (Nginx, Caddy, Envoy, Cloudflare) стоит на переднем крае от имени сервера: скрывает внутреннюю топологию, централизованно управляет TLS-сертификатами, распределяет трафик между репликами, сжимает ответы и отбивает вредоносные запросы.',
    keyFacts: [
      'В отличие от Forward Proxy (работает на стороне клиента), Reverse Proxy защищает и масштабирует серверную сторону — клиент даже не знает о бэкендах за ним.',
      'Выполняет **TLS Termination**: тяжёлая криптография и HTTP/3 обрабатываются на краю, а к внутренним сервисам трафик может идти по лёгкому HTTP/2 или gRPC.',
      'Передаёт бэкенду реальный адрес клиента через заголовки `X-Forwarded-For`, `X-Real-IP` и `Forwarded`.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Приём входящего соединения на периметре (Edge)',
        direction: 'Клиент → Reverse Proxy',
        packetOrMessage: 'TCP/QUIC :443 → TLS 1.3 Termination (SNI + ALPN)',
        technicalDetail:
          'DNS домена указывает на IP обратного прокси. Прокси завершает TLS-рукопожатие, выбирая нужный сертификат по SNI, и принимает HTTP/2 или HTTP/3 запрос.',
        whyItWorksThisWay:
          'Централизация сертификатов и HTTP/3 в одном слое избавляет каждый микросервис от дублирования сложной TLS-конфигурации.',
      },
      {
        stepNumber: 2,
        title: 'Фильтрация WAF, Rate Limiting и проверка кэша',
        direction: 'Reverse Proxy',
        packetOrMessage: 'Rate Limit Check → WAF Rules → Edge Cache Lookup',
        technicalDetail:
          'Прокси отсекает DDoS-всплески и типовые атаки, а если запрошен статический или кэшируемый ресурс — мгновенно отдаёт его из памяти, не тревожа бэкенд.',
        whyItWorksThisWay:
          'Снижает нагрузку на базы данных и приложения в разы и ускоряет отклик для пользователей.',
      },
      {
        stepNumber: 3,
        title: 'L7-маршрутизация и балансировка (Upstream Selection)',
        direction: 'Reverse Proxy → Пул бэкендов',
        packetOrMessage: '/api/* → API Cluster (Round Robin / Least Conn) | /ws → WS Nodes',
        technicalDetail:
          'По домену, пути URL или заголовкам прокси выбирает нужный кластер и живой сервер (исключая упавшие узлы по результатам Health Check).',
        whyItWorksThisWay:
          'Позволяет обновлять бэкенды без простоя (Zero-Downtime Deploy) и объединять десятки микросервисов под одним доменом.',
      },
      {
        stepNumber: 4,
        title: 'Проксирование запроса с заголовками контекста',
        direction: 'Reverse Proxy → Внутренний бэкенд',
        packetOrMessage: 'X-Forwarded-For, X-Forwarded-Proto: https, Host',
        technicalDetail:
          'Прокси отправляет запрос на внутренний сервер (часто по пулу постоянных Keep-Alive соединений), добавляя исходный IP клиента и схему протокола.',
        whyItWorksThisWay:
          'Без `X-Forwarded-For` бэкенд видел бы только локальный IP самого прокси, что сломало бы логи, геолокацию и лимиты запросов.',
      },
      {
        stepNumber: 5,
        title: 'Сжатие, добавление защитных заголовков и ответ клиенту',
        direction: 'Reverse Proxy → Клиент',
        packetOrMessage: 'Brotli/Gzip + HSTS/CSP → HTTP/2 или HTTP/3 ответ',
        technicalDetail:
          'Получив ответ бэкенда, прокси буферизует его (чтобы медленный клиент не занимал воркер приложения), сжимает Brotli/gzip и отдаёт клиенту.',
        whyItWorksThisWay:
          'Буферизация и сжатие на уровне высокопроизводительного C/Rust-прокси освобождают прикладной сервер для бизнес-логики.',
      },
    ],
    dependsOn: ['http', 'https', 'tls-ssl', 'tcp', 'quic'],
    usedBy: ['http', 'https', 'websocket'],
    security: {
      summary:
        'Reverse Proxy — мощный щит инфраструктуры, но ошибки в доверии заголовкам или расхождения парсинга открывают серьёзные уязвимости.',
      vulnerabilities: [
        'Подделка заголовка `X-Forwarded-For` клиентом, если прокси дописывает, а не перезаписывает его на границе.',
        'HTTP Request Smuggling из-за разного толкования границ запросов между прокси и бэкендом.',
        'Единая точка отказа (SPOF), если перед прокси нет резервирования (Anycast / VRRP / несколько инстансов).',
      ],
      mitigationsOrSuccessors: [
        'Всегда перезаписывать `X-Real-IP` на внешнем прокси и принимать `X-Forwarded-*` на бэкенде только с доверенных IP прокси.',
        'Использовать mTLS (взаимный TLS) на участке «Reverse Proxy ↔ Бэкенд» в Zero-Trust архитектуре.',
      ],
    },
  },
];
