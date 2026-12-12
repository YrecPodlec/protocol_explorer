import type { Comparison } from '../types';

export const SERVICE_COMPARISONS: ReadonlyArray<Comparison> = [
  // ===========================================================================
  // WireGuard vs IPsec
  // ===========================================================================
  {
    slug: 'wireguard-vs-ipsec',
    title: 'WireGuard vs IPsec',
    shortTitle: 'WireGuard / IPsec',
    summary:
      'Минималистичный современный VPN в ядре ОС против универсального корпоративного стандарта с богатой экосистемой и множеством режимов.',
    items: [
      {
        id: 'wireguard',
        name: 'WireGuard',
        protocolSlug: 'wireguard',
        tagline: 'Простой, быстрый, с фиксированной современной криптографией',
        pros: [
          'Около 4000 строк кода — легко аудировать, меньше поверхность атаки.',
          'Высокая скорость и низкий расход батареи, 1-RTT рукопожатие.',
          'Мгновенный роуминг и «невидимость» для сканеров портов.',
        ],
        cons: [
          'Нет согласования шифров: смена алгоритмов требует новой версии протокола.',
          'Статическая привязка IP к ключу — для динамических сценариев нужна обвязка.',
          'Узнаваемая UDP-сигнатура, блокируется DPI.',
        ],
        bestFor: 'Личные и командные VPN, мобильные клиенты, связь между серверами, Zero Trust (Tailscale и др.).',
      },
      {
        id: 'ipsec',
        name: 'IPsec (IKEv2)',
        protocolSlug: 'ipsec',
        tagline: 'Стандарт де-факто для Site-to-Site и совместимости с вендорами',
        pros: [
          'Поддержка в любом сетевом оборудовании и всех ОС «из коробки».',
          'Гибкая аутентификация: сертификаты, EAP, RADIUS, интеграция с каталогами.',
          'Аппаратное ускорение на корпоративных шлюзах, MOBIKE для мобильности.',
        ],
        cons: [
          'Большая сложность конфигурации и расхождения между вендорами.',
          'Много устаревших опций (IKEv1, 3DES, SHA-1) — легко ошибиться.',
          'Сложная отладка, NAT-T (UDP 4500) и инкапсуляция ESP.',
        ],
        bestFor: 'Site-to-Site между разнородным оборудованием, корпоративный удалённый доступ, облачные VPN-шлюзы.',
      },
    ],
    criteria: [
      { id: 'layer', label: 'Уровень и транспорт' },
      { id: 'crypto', label: 'Криптография' },
      { id: 'handshake', label: 'Установка туннеля' },
      { id: 'code', label: 'Размер и сложность' },
      { id: 'config', label: 'Настройка' },
      { id: 'roaming', label: 'Роуминг / смена IP' },
      { id: 'auth', label: 'Аутентификация' },
      { id: 'compat', label: 'Совместимость с оборудованием' },
    ],
    rows: [
      {
        criterionId: 'layer',
        values: {
          wireguard: 'L3-туннель поверх UDP (порт 51820 по умолчанию)',
          ipsec: 'L3: IKEv2 по UDP 500/4500 + ESP (IP-протокол 50)',
        },
      },
      {
        criterionId: 'crypto',
        values: {
          wireguard: 'Фиксированный набор: Curve25519, ChaCha20-Poly1305, BLAKE2s',
          ipsec: 'Согласуемый: AES-GCM/CBC, SHA-2, DH-группы, ECP и др.',
        },
        winnerId: 'wireguard',
      },
      {
        criterionId: 'handshake',
        values: {
          wireguard: '1 RTT (Noise_IK), ключи ротируются каждые ~2 мин',
          ipsec: '2 обмена IKE_SA_INIT + IKE_AUTH, ротация по таймеру/объёму',
        },
        winnerId: 'wireguard',
      },
      {
        criterionId: 'code',
        values: {
          wireguard: '≈ 4 тыс. строк в ядре Linux',
          ipsec: 'Сотни тысяч строк, множество режимов (Tunnel/Transport, AH/ESP)',
        },
        winnerId: 'wireguard',
      },
      {
        criterionId: 'config',
        values: {
          wireguard: 'Несколько строк: ключи, AllowedIPs, Endpoint',
          ipsec: 'Политики SPD/SA, proposals, traffic selectors — сложнее',
        },
        winnerId: 'wireguard',
      },
      {
        criterionId: 'roaming',
        values: {
          wireguard: 'Мгновенный: пир обновляется по первому валидному пакету',
          ipsec: 'Через MOBIKE (IKEv2), зависит от реализации',
        },
        winnerId: 'wireguard',
      },
      {
        criterionId: 'auth',
        values: {
          wireguard: 'Только публичные ключи пиров (PSK опционально)',
          ipsec: 'X.509, EAP, PSK, интеграция с RADIUS/LDAP',
        },
        winnerId: 'ipsec',
      },
      {
        criterionId: 'compat',
        values: {
          wireguard: 'Растёт: Linux, BSD, Windows, macOS, мобильные; не везде в «железе»',
          ipsec: 'Практически любое корпоративное и операторское оборудование',
        },
        winnerId: 'ipsec',
      },
    ],
    verdict: {
      headline: 'WireGuard — простота и скорость, IPsec — универсальность и совместимость',
      text:
        'Если вы контролируете оба конца туннеля, WireGuard обычно проще, быстрее и безопаснее в эксплуатации. IPsec незаменим, когда нужно соединиться с чужим или унаследованным оборудованием и использовать корпоративную аутентификацию.',
      recommendations: [
        { itemId: 'wireguard', when: 'нужен быстрый и понятный VPN для людей и серверов, где вы управляете обеими сторонами.' },
        { itemId: 'ipsec', when: 'интегрируетесь с оборудованием вендоров, облачными VPN-шлюзами или требуется EAP/сертификаты каталога.' },
      ],
    },
    glossaryTermIds: ['vpn-tunnel', 'symmetric-encryption', 'diffie-hellman-pfs', 'encapsulation', 'mtu-mss', 'nat'],
  },

  // ===========================================================================
  // POP3 vs IMAP
  // ===========================================================================
  {
    slug: 'pop3-vs-imap',
    title: 'POP3 vs IMAP',
    shortTitle: 'POP3 / IMAP',
    summary:
      'Два способа читать почту: забрать письма на устройство (POP3) или работать с общим ящиком на сервере с синхронизацией между устройствами (IMAP).',
    items: [
      {
        id: 'pop3',
        name: 'POP3',
        protocolSlug: 'pop3',
        tagline: 'Скачать и хранить локально',
        pros: [
          'Очень простой протокол, минимальная нагрузка на сервер.',
          'Письма доступны офлайн и не занимают место на сервере.',
          'Удобен для архивации одного устройства.',
        ],
        cons: [
          'Нет синхронизации папок, флагов «прочитано» и черновиков между устройствами.',
          'Скачивает письма целиком, включая вложения.',
          'Риск потери почты при поломке единственного устройства.',
        ],
        bestFor: 'Один компьютер, архивирование, очень ограниченный канал или квота на сервере.',
      },
      {
        id: 'imap',
        name: 'IMAP',
        protocolSlug: 'imap',
        tagline: 'Сервер — единый источник правды',
        pros: [
          'Синхронизация папок, флагов и состояний на всех устройствах.',
          'Выборочная загрузка заголовков и вложений, поиск на сервере.',
          'IDLE для мгновенных push-уведомлений, несколько клиентов одновременно.',
        ],
        cons: [
          'Сложнее протокол и выше нагрузка на сервер.',
          'Ящик ограничен квотой сервера, нужен интернет для полной работы.',
          'Компрометация аккаунта раскрывает всю историю переписки.',
        ],
        bestFor: 'Современная работа с почтой: телефон, ноутбук и веб-интерфейс одновременно.',
      },
    ],
    criteria: [
      { id: 'storage', label: 'Где хранятся письма' },
      { id: 'sync', label: 'Синхронизация устройств' },
      { id: 'folders', label: 'Папки и флаги' },
      { id: 'traffic', label: 'Объём трафика' },
      { id: 'offline', label: 'Офлайн-доступ' },
      { id: 'push', label: 'Мгновенные уведомления' },
      { id: 'ports', label: 'Порты' },
      { id: 'server', label: 'Нагрузка на сервер' },
    ],
    rows: [
      {
        criterionId: 'storage',
        values: {
          pop3: 'Локально на устройстве (на сервере — до скачивания)',
          imap: 'На сервере; клиент кэширует по необходимости',
        },
      },
      {
        criterionId: 'sync',
        values: {
          pop3: 'Нет',
          imap: 'Полная двусторонняя',
        },
        winnerId: 'imap',
      },
      {
        criterionId: 'folders',
        values: {
          pop3: 'Только входящие, без серверных папок и состояний',
          imap: 'Иерархия папок, флаги (\\Seen, \\Flagged), поиск',
        },
        winnerId: 'imap',
      },
      {
        criterionId: 'traffic',
        values: {
          pop3: 'Скачивание писем целиком',
          imap: 'Сначала метаданные, вложения по запросу',
        },
        winnerId: 'imap',
      },
      {
        criterionId: 'offline',
        values: {
          pop3: 'Полный доступ ко всем скачанным письмам',
          imap: 'Зависит от кэша клиента',
        },
        winnerId: 'pop3',
      },
      {
        criterionId: 'push',
        values: {
          pop3: 'Только периодический опрос',
          imap: 'IDLE — мгновенные события',
        },
        winnerId: 'imap',
      },
      {
        criterionId: 'ports',
        values: {
          pop3: '110 (STLS) / 995 (POP3S)',
          imap: '143 (STARTTLS) / 993 (IMAPS)',
        },
      },
      {
        criterionId: 'server',
        values: {
          pop3: 'Низкая',
          imap: 'Выше (хранение, индексы, поиск)',
        },
        winnerId: 'pop3',
      },
    ],
    verdict: {
      headline: 'Для нескольких устройств выбирайте IMAP',
      text:
        'POP3 уместен в узких сценариях «один компьютер, один архив». Во всех остальных случаях IMAP удобнее: единое состояние ящика на всех устройствах, экономия трафика и мгновенные уведомления. Оба протокола следует использовать только по TLS (порты 995 и 993).',
      recommendations: [
        { itemId: 'pop3', when: 'нужен локальный архив на единственном устройстве или сервер строго ограничен по месту.' },
        { itemId: 'imap', when: 'читаете почту с телефона, ноутбука и из браузера и хотите одинаковое состояние везде.' },
      ],
    },
    glossaryTermIds: ['keep-alive', 'handshake', 'port', 'symmetric-encryption'],
  },

  // ===========================================================================
  // HTTP Proxy vs SOCKS5 vs Reverse Proxy
  // ===========================================================================
  {
    slug: 'http-proxy-vs-socks5-vs-reverse-proxy',
    title: 'HTTP Proxy vs SOCKS5 vs Reverse Proxy',
    shortTitle: 'HTTP Proxy / SOCKS5 / Reverse',
    summary:
      'Три вида посредников: веб-ориентированный прямой прокси, универсальный низкоуровневый SOCKS5 и обратный прокси перед серверами приложений.',
    items: [
      {
        id: 'http-proxy',
        name: 'HTTP Proxy',
        protocolSlug: 'http-proxy',
        tagline: 'Прямой прокси для HTTP/HTTPS (CONNECT)',
        pros: [
          'Понимает HTTP: кэширование, фильтрация по URL/категориям, аутентификация.',
          'Поддерживается браузерами и ОС, настройка через PAC/WPAD.',
          'Централизованный контроль и аудит исходящего веб-трафика.',
        ],
        cons: [
          'Ориентирован на веб-трафик (HTTP, HTTPS через CONNECT).',
          'Клиент ↔ прокси по умолчанию без шифрования (Basic Auth виден).',
          'TLS-инспекция нарушает сквозную приватность.',
        ],
        bestFor: 'Корпоративный выход в интернет, фильтрация и кэширование веб-трафика.',
      },
      {
        id: 'socks5',
        name: 'SOCKS5',
        protocolSlug: 'socks5',
        tagline: 'Универсальный посредник для TCP и UDP',
        pros: [
          'Не зависит от протокола: почта, SSH, игры, торрент-клиенты и т. д.',
          'Поддерживает UDP ASSOCIATE и удалённое разрешение DNS (socks5h).',
          'Простой и лёгкий; легко поднимается через `ssh -D`.',
        ],
        cons: [
          'Не шифрует трафик сам по себе.',
          'Не кэширует и не фильтрует по содержимому.',
          'Риск DNS-утечек при использовании socks5 вместо socks5h.',
        ],
        bestFor: 'Туннелирование произвольных приложений, обход ограничений, динамический проброс SSH.',
      },
      {
        id: 'reverse-proxy',
        name: 'Reverse Proxy',
        protocolSlug: 'reverse-proxy',
        tagline: 'Фронтенд перед серверами приложений',
        pros: [
          'Завершение TLS, HTTP/2/3, сжатие и кэширование на периметре.',
          'Балансировка нагрузки, health-check и защита (WAF, rate limiting).',
          'Скрывает внутреннюю топологию и упрощает деплой без простоя.',
        ],
        cons: [
          'Единая точка отказа без резервирования.',
          'Ошибки в доверии заголовкам `X-Forwarded-*` и расхождения парсинга.',
          'Дополнительный хоп добавляет немного задержки и сложность отладки.',
        ],
        bestFor: 'Публикация веб-сервисов и API, CDN-края, балансировка и защита серверов.',
      },
    ],
    criteria: [
      { id: 'side', label: 'Чью сторону представляет', hint: 'Клиента или сервера' },
      { id: 'layer', label: 'Уровень / что понимает' },
      { id: 'traffic', label: 'Поддерживаемый трафик' },
      { id: 'tls', label: 'Работа с TLS' },
      { id: 'cache', label: 'Кэширование и фильтрация' },
      { id: 'balance', label: 'Балансировка нагрузки' },
      { id: 'hides', label: 'Что скрывает' },
      { id: 'ports', label: 'Типичные порты' },
    ],
    rows: [
      {
        criterionId: 'side',
        values: {
          'http-proxy': 'Клиента (Forward)',
          socks5: 'Клиента (Forward)',
          'reverse-proxy': 'Сервера (Reverse)',
        },
      },
      {
        criterionId: 'layer',
        values: {
          'http-proxy': 'L7: разбирает HTTP-запросы',
          socks5: 'L5: пересылает байты, не интерпретируя протокол',
          'reverse-proxy': 'L7 (или L4): маршрутизация по хосту, пути, заголовкам',
        },
      },
      {
        criterionId: 'traffic',
        values: {
          'http-proxy': 'HTTP и HTTPS (через CONNECT)',
          socks5: 'Любой TCP, а также UDP',
          'reverse-proxy': 'HTTP/1.1, HTTP/2, HTTP/3, WebSocket, gRPC',
        },
        winnerId: 'socks5',
      },
      {
        criterionId: 'tls',
        values: {
          'http-proxy': 'Пробрасывает туннель CONNECT, без вскрытия (если нет инспекции)',
          socks5: 'Не участвует — прозрачный проброс байтов',
          'reverse-proxy': 'Терминирует TLS, выбирает сертификат по SNI',
        },
      },
      {
        criterionId: 'cache',
        values: {
          'http-proxy': 'Да (HTTP), фильтрация по URL/домену',
          socks5: 'Нет',
          'reverse-proxy': 'Да, кэш на периметре и сжатие',
        },
        winnerId: 'reverse-proxy',
      },
      {
        criterionId: 'balance',
        values: {
          'http-proxy': 'Нет',
          socks5: 'Нет',
          'reverse-proxy': 'Да (Round Robin, Least Conn, IP Hash, health-check)',
        },
        winnerId: 'reverse-proxy',
      },
      {
        criterionId: 'hides',
        values: {
          'http-proxy': 'IP клиента от целевого сайта',
          socks5: 'IP клиента от целевого сервера (и DNS при socks5h)',
          'reverse-proxy': 'Внутренние серверы и топологию от клиентов',
        },
      },
      {
        criterionId: 'ports',
        values: {
          'http-proxy': '3128, 8080',
          socks5: '1080',
          'reverse-proxy': '80, 443 (TCP/UDP)',
        },
      },
    ],
    verdict: {
      headline: 'Forward — для клиентов, Reverse — для серверов, SOCKS5 — для универсальности',
      text:
        'HTTP Proxy и SOCKS5 находятся на стороне пользователя: первый хорош для контроля веб-трафика, второй — для проброса любых приложений. Reverse Proxy защищает и масштабирует сервис, и без него сегодня не обходится ни один высоконагруженный сайт. Для настоящей защиты канала сами по себе они не подходят — для этого нужны TLS/SSH или VPN.',
      recommendations: [
        { itemId: 'http-proxy', when: 'нужно централизованно фильтровать, кэшировать и логировать исходящий веб-трафик организации.' },
        { itemId: 'socks5', when: 'нужно пропустить через посредника произвольные приложения и UDP, например через `ssh -D`.' },
        { itemId: 'reverse-proxy', when: 'публикуете сервис: нужны TLS на краю, балансировка, кэш и защита от атак.' },
      ],
    },
    glossaryTermIds: ['proxy', 'load-balancer', 'firewall-acl', 'vpn-tunnel', 'dns-cache', 'keep-alive'],
  },
];
