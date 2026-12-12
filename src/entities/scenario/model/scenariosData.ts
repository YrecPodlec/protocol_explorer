import type { Scenario } from './types';

export const SCENARIOS_DATA: ReadonlyArray<Scenario> = [
  // ===========================================================================
  // 1. Открытие HTTPS-сайта в браузере
  // ===========================================================================
  {
    slug: 'open-https-site',
    title: 'Открытие HTTPS-сайта в браузере',
    subtitle: 'DHCP → DNS → TCP → TLS/SSL → HTTP',
    icon: 'globe',
    summary:
      'Что происходит между нажатием Enter в адресной строке и появлением страницы: от получения IP-адреса до зашифрованного HTTP-обмена.',
    goal:
      'Показать, как пять протоколов последовательно «достраивают» канал: сначала сетевые настройки, затем имя → IP, надёжное соединение, шифрование и только потом сам веб-запрос.',
    chain: [
      { protocolSlug: 'dhcp', label: 'DHCP' },
      { protocolSlug: 'dns', label: 'DNS' },
      { protocolSlug: 'tcp', label: 'TCP' },
      { protocolSlug: 'tls-ssl', label: 'TLS/SSL' },
      { protocolSlug: 'http', label: 'HTTP' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Получение IP-адреса, шлюза и DNS-сервера',
        protocolSlug: 'dhcp',
        direction: 'Ноутбук ↔ Роутер (DHCP-сервер)',
        packetOrMessage: 'DHCPDISCOVER → OFFER → REQUEST → ACK (DORA)',
        description:
          'При подключении к сети устройство без IP-адреса рассылает Broadcast, а роутер выдаёт в аренду адрес (например, 192.168.1.42), маску, шлюз по умолчанию и адреса DNS-резолверов.',
        whyItMatters:
          'Без этих четырёх параметров устройство не знает ни своего адреса, ни куда слать пакеты «наружу», ни кого спрашивать про имена доменов.',
        glossaryTermIds: ['ip-address', 'routing-table', 'unicast-multicast-broadcast'],
      },
      {
        stepNumber: 2,
        title: 'Преобразование имени домена в IP-адрес',
        protocolSlug: 'dns',
        direction: 'Браузер → Кэш ОС → Резолвер → Авторитетный NS',
        packetOrMessage: 'DNS Query (UDP :53): example.com IN A? → 93.184.216.34 (TTL=3600)',
        description:
          'Браузер проверяет собственный и системный DNS-кэш, затем спрашивает рекурсивный резолвер (из DHCP). Тот при промахе обходит иерархию Root → TLD → NS домена и возвращает IP-адрес с временем жизни записи.',
        whyItMatters:
          'Маршрутизаторы доставляют пакеты только по IP. Кэширование и TTL делают повторные обращения к сайту почти мгновенными.',
        glossaryTermIds: ['dns-cache', 'dns-records', 'ttl'],
      },
      {
        stepNumber: 3,
        title: 'Выбор маршрута и доставка кадров до шлюза',
        protocolSlug: 'ip',
        direction: 'Ноутбук → Роутер → Провайдер → Сервер',
        packetOrMessage: 'IP Packet [Src 192.168.1.42 → Dst 93.184.216.34, TTL=64]',
        description:
          'Адрес сервера вне локальной подсети, поэтому пакет отправляется на шлюз по умолчанию. Роутер выполняет NAT (подмена приватного адреса на публичный) и пересылает пакет дальше хоп за хопом, уменьшая TTL.',
        whyItMatters:
          'IP отвечает только за адресацию и маршрутизацию «как получится» (best-effort). Надёжность должен добавить транспортный уровень.',
        glossaryTermIds: ['nat', 'arp', 'mac-address', 'encapsulation'],
      },
      {
        stepNumber: 4,
        title: 'Установка надёжного соединения (Three-way handshake)',
        protocolSlug: 'tcp',
        direction: 'Браузер ↔ Веб-сервер (:443)',
        packetOrMessage: 'SYN → SYN-ACK → ACK',
        description:
          'Клиент и сервер обмениваются начальными номерами последовательностей и параметрами (MSS, окно, SACK). После ACK соединение переходит в состояние ESTABLISHED.',
        whyItMatters:
          'Рукопожатие стоит 1 RTT, но создаёт упорядоченный надёжный поток байтов, поверх которого уже можно строить шифрование и HTTP.',
        glossaryTermIds: ['handshake', 'ack-sack', 'port', 'rtt-latency-jitter'],
      },
      {
        stepNumber: 5,
        title: 'Согласование шифрования и проверка сертификата',
        protocolSlug: 'tls-ssl',
        direction: 'Браузер ↔ Веб-сервер',
        packetOrMessage: 'ClientHello (SNI, ALPN, KeyShare) → ServerHello + Certificate + Finished',
        description:
          'Стороны выбирают AEAD-шифр, обмениваются долями эфемерных ключей ECDHE и вырабатывают общий сеансовый ключ. Браузер проверяет цепочку сертификатов до доверенного CA, срок действия и совпадение домена.',
        whyItMatters:
          'Проверка сертификата доказывает, что вы говорите с настоящим сайтом, а эфемерные ключи (PFS) защищают записанный трафик даже при будущей утечке ключа сервера.',
        glossaryTermIds: ['certificate-ca', 'diffie-hellman-pfs', 'symmetric-encryption', 'mitm'],
      },
      {
        stepNumber: 6,
        title: 'Зашифрованный HTTP-запрос',
        protocolSlug: 'http',
        protocolLabel: 'HTTP (внутри TLS = HTTPS)',
        direction: 'Браузер → Веб-сервер',
        packetOrMessage: 'GET / HTTP/2 | Host: example.com | Accept-Encoding: br',
        description:
          'Браузер отправляет запрос уже внутри защищённого канала: путь, заголовки и cookies невидимы для провайдера и посредников в Wi-Fi. Заголовок Host позволяет одному IP обслуживать много сайтов.',
        whyItMatters:
          'Именно здесь «прячутся» чувствительные данные — логины, токены и содержимое страниц. Снаружи виден только факт соединения с IP-адресом и (до ECH) имя домена в SNI.',
        glossaryTermIds: ['keep-alive', 'multiplexing'],
      },
      {
        stepNumber: 7,
        title: 'Ответ сервера и повторное использование соединения',
        protocolSlug: 'http',
        direction: 'Веб-сервер → Браузер',
        packetOrMessage: 'HTTP/2 200 OK | Content-Type: text/html | Cache-Control, ETag',
        description:
          'Сервер возвращает HTML; браузер разбирает его и параллельно, по тому же соединению, запрашивает CSS, JS и изображения. Соединение остаётся открытым (Keep-Alive) для следующих запросов.',
        whyItMatters:
          'Мультиплексирование и кэширование экономят рукопожатия: вся дорогая подготовка (DNS, TCP, TLS) выполняется один раз на множество ресурсов.',
        glossaryTermIds: ['multiplexing', 'head-of-line-blocking', 'keep-alive'],
      },
    ],
    takeaways: [
      'Каждый протокол решает одну задачу и опирается на предыдущий: адрес → имя → надёжность → защита → приложение.',
      'Основная задержка при первом визите — сумма RTT: DNS + TCP (1 RTT) + TLS 1.3 (1 RTT). HTTP/3 (QUIC) объединяет два последних шага.',
      'Шифруется только то, что внутри TLS: IP-адрес сервера, порт и (без ECH) имя в SNI остаются видимыми.',
    ],
  },

  // ===========================================================================
  // 2. Подключение к Wi-Fi в отеле
  // ===========================================================================
  {
    slug: 'hotel-wifi',
    title: 'Подключение к Wi-Fi в отеле',
    subtitle: 'Wi-Fi → DHCP → Captive Portal → DNS → HTTPS',
    icon: 'wifi',
    summary:
      'Как смартфон попадает в гостевую сеть отеля, получает адрес, видит страницу авторизации и только после неё получает настоящий интернет.',
    goal:
      'Объяснить, почему «подключено» к Wi-Fi ещё не значит «есть интернет», и какую роль играют DHCP, DNS-подмена и перехват HTTP на шлюзе.',
    chain: [
      { protocolSlug: 'wifi-wpa2', label: 'Wi-Fi' },
      { protocolSlug: 'dhcp', label: 'DHCP' },
      { protocolSlug: 'captive-portal', label: 'Captive Portal' },
      { protocolSlug: 'dns', label: 'DNS' },
      { protocolSlug: 'https', label: 'HTTPS' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Обнаружение сети и ассоциация с точкой доступа',
        protocolSlug: 'wifi-wpa2',
        protocolLabel: 'Wi-Fi (802.11)',
        direction: 'Смартфон ↔ Точка доступа (AP)',
        packetOrMessage: 'Beacon / Probe → Authentication (Open) → Association Request/Response',
        description:
          'Телефон слышит Beacon-кадры с именем сети (SSID) и поддерживаемыми режимами. Гостевые сети отелей часто открыты (или используют WPA3 Enhanced Open / OWE), поэтому ассоциация проходит без пароля.',
        whyItMatters:
          'На этом этапе устройство получает только канальную связь (L2) с радиоточкой. IP-адреса и доступа в интернет у него ещё нет.',
        glossaryTermIds: ['ssid-bssid', 'mac-address'],
      },
      {
        stepNumber: 2,
        title: 'Защита радиоканала (если сеть шифруется)',
        protocolSlug: 'wpa3',
        protocolLabel: 'WPA2/WPA3 или OWE',
        direction: 'Смартфон ↔ Точка доступа',
        packetOrMessage: 'SAE Commit/Confirm → 4-Way Handshake (PTK, GTK)',
        description:
          'Если отель включил шифрование, стороны выполняют рукопожатие и вырабатывают индивидуальные ключи сессии. В режиме OWE шифрование есть даже без пароля — каждый клиент получает свой ключ.',
        whyItMatters:
          'Без шифрования радиоэфира соседи по залу могут пассивно слушать весь незащищённый трафик. Индивидуальные ключи делают прослушку бессмысленной.',
        glossaryTermIds: ['symmetric-encryption', 'diffie-hellman-pfs', 'mitm'],
      },
      {
        stepNumber: 3,
        title: 'Получение сетевых настроек',
        protocolSlug: 'dhcp',
        direction: 'Смартфон ↔ DHCP-сервер шлюза',
        packetOrMessage: 'DISCOVER → OFFER → REQUEST → ACK (+ DNS, Gateway, опционально Option 114)',
        description:
          'Шлюз отеля выдаёт приватный IP из гостевой подсети, адрес шлюза и DNS-сервер. Часть сетей дополнительно сообщает URL портала через DHCP Option 114 (Captive-Portal API).',
        whyItMatters:
          'Шлюз уже знает MAC клиента, но помечает его как «неавторизованного» — весь внешний трафик будет ограничен до прохождения портала.',
        glossaryTermIds: ['ip-address', 'subnet-cidr', 'vlan'],
      },
      {
        stepNumber: 4,
        title: 'Фоновая проверка наличия интернета',
        protocolSlug: 'captive-portal',
        direction: 'Смартфон → Тестовый URL (HTTP :80)',
        packetOrMessage: 'GET /generate_204 (Android) / hotspot-detect.html (iOS)',
        description:
          'ОС автоматически делает открытый HTTP-запрос на известный адрес и ожидает строго определённый ответ (204 или «Success»). Вместо него шлюз возвращает редирект.',
        whyItMatters:
          'Проверка идёт по HTTP намеренно: подмена HTTPS вызвала бы ошибку сертификата. Так ОС понимает, что она «за порталом», и открывает окно входа.',
        glossaryTermIds: ['firewall-acl', 'mitm'],
      },
      {
        stepNumber: 5,
        title: 'Разрешение имени портала',
        protocolSlug: 'dns',
        direction: 'Смартфон → DNS шлюза',
        packetOrMessage: 'DNS Query: connectivitycheck.gstatic.com → IP шлюза (подмена)',
        description:
          'До авторизации шлюз отвечает на любые DNS-запросы собственным адресом либо разрешает только имя портала. Браузер получает IP локального сервера авторизации.',
        whyItMatters:
          'DNS-перехват — самый простой способ «завернуть» любой первый запрос пользователя на страницу входа. Это же причина проблем при включённом DoH/приватном DNS.',
        glossaryTermIds: ['dns-cache', 'dns-records'],
      },
      {
        stepNumber: 6,
        title: 'Авторизация гостя на странице портала',
        protocolSlug: 'captive-portal',
        direction: 'Смартфон ↔ Сервер портала → Шлюз',
        packetOrMessage: 'HTTP 302 → POST /login (номер комнаты + фамилия / SMS-код)',
        description:
          'Гость вводит данные, сервер портала проверяет их в системе отеля и командует шлюзу открыть доступ для связки MAC+IP на заданное время (например, 24 часа или до выезда).',
        whyItMatters:
          'Портал — это контроль доступа, а не шифрование: после входа трафик по-прежнему не защищён, если не используется HTTPS или VPN.',
        glossaryTermIds: ['aaa-8021x', 'mac-address', 'firewall-acl'],
      },
      {
        stepNumber: 7,
        title: 'Настоящий DNS и защищённый выход в интернет',
        protocolSlug: 'https',
        direction: 'Смартфон ↔ Интернет через шлюз отеля',
        packetOrMessage: 'DNS (реальный ответ) → TCP+TLS :443 → HTTP/2',
        description:
          'Шлюз добавил устройство в список разрешённых. Повторная системная проверка проходит, окно портала закрывается, и браузер получает настоящие IP-адреса сайтов и устанавливает обычные HTTPS-соединения.',
        whyItMatters:
          'Сквозное шифрование HTTPS защищает данные даже в чужой сети. Для не-веб-приложений и защиты от подмены DNS стоит включить VPN или DoH.',
        glossaryTermIds: ['certificate-ca', 'vpn-tunnel', 'nat'],
      },
    ],
    takeaways: [
      'Подключение к Wi-Fi (L2), получение IP (DHCP) и авторизация портала (L7) — три независимых этапа.',
      'Captive Portal работает за счёт перехвата открытого HTTP и подмены DNS, поэтому ломается из-за HSTS, DoH и VPN, запущенных до входа.',
      'Портал ничего не шифрует: защиту в публичной сети обеспечивают WPA3/OWE на радиоуровне и HTTPS/VPN выше.',
    ],
  },

  // ===========================================================================
  // 3. Видеозвонок в браузере
  // ===========================================================================
  {
    slug: 'browser-video-call',
    title: 'Видеозвонок в браузере',
    subtitle: 'HTTPS → WebSocket → STUN/ICE → WebRTC → DTLS → UDP',
    icon: 'video',
    summary:
      'Как два браузера за NAT находят друг друга, договариваются о кодеках, шифруют медиа и передают видео напрямую по UDP.',
    goal:
      'Показать разделение ролей: веб-инфраструктура (HTTPS, WebSocket) нужна только для знакомства и сигнализации, а сам звонок идёт по UDP со своей схемой шифрования.',
    chain: [
      { protocolSlug: 'https', label: 'HTTPS' },
      { protocolSlug: 'websocket', label: 'WebSocket' },
      { protocolSlug: 'webrtc', label: 'STUN/ICE' },
      { protocolSlug: 'webrtc', label: 'WebRTC' },
      { protocolSlug: 'tls-ssl', label: 'DTLS' },
      { protocolSlug: 'udp', label: 'UDP' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Загрузка веб-приложения звонков',
        protocolSlug: 'https',
        direction: 'Браузер ↔ Веб-сервер',
        packetOrMessage: 'GET / → HTML + JS (getUserMedia, RTCPeerConnection)',
        description:
          'Пользователь открывает страницу видеосервиса по HTTPS. Браузер получает код приложения и запрашивает у пользователя разрешение на камеру и микрофон.',
        whyItMatters:
          'WebRTC доступен только на защищённых origin (HTTPS или localhost): иначе любой посредник мог бы подменить код и включить вашу камеру.',
        glossaryTermIds: ['certificate-ca', 'mitm'],
      },
      {
        stepNumber: 2,
        title: 'Открытие канала сигнализации',
        protocolSlug: 'websocket',
        direction: 'Браузер A ↔ Сервер сигнализации ↔ Браузер B',
        packetOrMessage: 'GET /signal | Upgrade: websocket → 101 Switching Protocols',
        description:
          'Оба участника открывают постоянное двустороннее WebSocket-соединение (wss://) к серверу комнаты, чтобы мгновенно обмениваться служебными сообщениями.',
        whyItMatters:
          'До установления прямого канала браузеры не знают IP друг друга. Серверу достаточно переслать им небольшие JSON-сообщения — медиа через него не пойдёт.',
        glossaryTermIds: ['keep-alive', 'socket'],
      },
      {
        stepNumber: 3,
        title: 'Обмен описаниями сессии (SDP Offer/Answer)',
        protocolSlug: 'webrtc',
        protocolLabel: 'WebRTC (SDP)',
        direction: 'Браузер A → Сигнальный сервер → Браузер B (и обратно)',
        packetOrMessage: 'SDP Offer → SDP Answer (кодеки Opus/VP9/AV1, отпечаток DTLS-сертификата)',
        description:
          'Инициатор формирует предложение: какие аудио- и видеокодеки он поддерживает и какой отпечаток сертификата будет использовать. Собеседник отвечает выбранными параметрами.',
        whyItMatters:
          'Отпечаток сертификата, переданный по защищённой сигнализации, позже позволит проверить подлинность P2P-канала без покупки сертификатов для каждого браузера.',
        glossaryTermIds: ['asymmetric-encryption', 'digital-signature-hash'],
      },
      {
        stepNumber: 4,
        title: 'Узнаём внешний адрес за NAT и собираем кандидатов',
        protocolSlug: 'webrtc',
        protocolLabel: 'STUN / TURN / ICE',
        direction: 'Браузер ↔ STUN/TURN-сервер',
        packetOrMessage: 'STUN Binding Request → ответ: ваш публичный IP:порт (Server Reflexive)',
        description:
          'Каждый браузер собирает «кандидатов»: локальные адреса (host), публичный адрес за NAT, полученный от STUN (srflx), и адрес-ретранслятор TURN (relay). Кандидаты пересылаются собеседнику через сигнализацию.',
        whyItMatters:
          'Большинство пользователей сидит за NAT и не видно снаружи. Без ICE прямой звонок невозможен, а TURN служит гарантированным запасным вариантом.',
        glossaryTermIds: ['stun-turn-ice', 'nat', 'ip-address', 'port'],
      },
      {
        stepNumber: 5,
        title: 'Проверка связности и «пробивание» NAT',
        protocolSlug: 'udp',
        direction: 'Браузер A ↔ Браузер B (напрямую)',
        packetOrMessage: 'STUN Connectivity Checks по UDP → выбор лучшей пары кандидатов',
        description:
          'Оба браузера одновременно шлют друг другу короткие UDP-пакеты. Исходящие пакеты «открывают» записи в таблицах NAT, и ответные проходят внутрь (UDP hole punching). Выбирается самая быстрая рабочая пара.',
        whyItMatters:
          'UDP не требует рукопожатия и не страдает от Head-of-Line Blocking: потерянный кадр видео лучше пропустить, чем остановить поток.',
        glossaryTermIds: ['head-of-line-blocking', 'rtt-latency-jitter', 'nat'],
      },
      {
        stepNumber: 6,
        title: 'Шифрованное рукопожатие поверх UDP',
        protocolSlug: 'tls-ssl',
        protocolLabel: 'DTLS',
        direction: 'Браузер A ↔ Браузер B',
        packetOrMessage: 'DTLS ClientHello → ServerHello/Certificate → Finished (сверка fingerprint из SDP)',
        description:
          'Поверх выбранного UDP-пути проходит DTLS-рукопожатие — «TLS для датаграмм». Браузеры сверяют отпечатки сертификатов с теми, что получили в SDP, и выводят ключи для SRTP.',
        whyItMatters:
          'Совпадение отпечатков исключает «человека посередине», а Forward Secrecy гарантирует, что запись звонка нельзя расшифровать позже.',
        glossaryTermIds: ['dtls-srtp', 'handshake', 'diffie-hellman-pfs'],
      },
      {
        stepNumber: 7,
        title: 'Передача аудио и видео (SRTP) и адаптация качества',
        protocolSlug: 'webrtc',
        protocolLabel: 'WebRTC (SRTP/RTCP)',
        direction: 'Браузер A ↔ Браузер B',
        packetOrMessage: 'SRTP (шифрованные кадры) + RTCP (потери, джиттер, RTT)',
        description:
          'Медиакадры шифруются ключами DTLS и летят по UDP. Обратная связь RTCP в реальном времени сообщает о потерях и задержке, а кодек автоматически снижает или повышает битрейт и разрешение.',
        whyItMatters:
          'Лучше на секунду ухудшить картинку, чем «заморозить» разговор: адаптация под качество сети — ключевая особенность реального времени.',
        glossaryTermIds: ['rtt-latency-jitter', 'congestion-control', 'dtls-srtp'],
      },
      {
        stepNumber: 8,
        title: 'Завершение звонка и освобождение ресурсов',
        protocolSlug: 'websocket',
        direction: 'Браузер ↔ Сервер сигнализации',
        packetOrMessage: 'JSON { type: "leave" } → Close frame (1000) → закрытие RTCPeerConnection',
        description:
          'Участник нажимает «Завершить»: по сигнализации уходит уведомление, закрываются DTLS-сессия и UDP-потоки, освобождаются камера и микрофон, а WebSocket возвращается в режим ожидания.',
        whyItMatters:
          'Чистое завершение освобождает записи NAT и ресурсы TURN-сервера, которые тарифицируются по трафику и времени.',
        glossaryTermIds: ['keep-alive'],
      },
    ],
    takeaways: [
      'Сигнализация (HTTPS + WebSocket) и медиа (UDP + SRTP) — две независимые плоскости: стандарт WebRTC не задаёт формат сигнализации.',
      'ICE/STUN/TURN нужны из-за NAT: прямое P2P-соединение устанавливается не всегда, поэтому всегда предусмотрен ретранслятор.',
      'DTLS-SRTP шифрование обязательно — незащищённого WebRTC не существует, но в групповых звонках через SFU шифрование завершается на сервере.',
    ],
  },

  // ===========================================================================
  // 4. Отправка и чтение электронной почты
  // ===========================================================================
  {
    slug: 'email-send-read',
    title: 'Отправка и чтение электронной почты',
    subtitle: 'DNS (MX) → SMTP → TLS/SSL → IMAP',
    icon: 'mail',
    summary:
      'Путь письма от кнопки «Отправить» в клиенте Алисы до уведомления на телефоне Боба: поиск сервера по MX, пересылка по SMTP, шифрование и синхронизация по IMAP.',
    goal:
      'Показать, что почта — это асинхронная цепочка независимых серверов и два разных протокола: SMTP «толкает» письма, а IMAP позволяет их читать и синхронизировать.',
    chain: [
      { protocolSlug: 'dns', label: 'DNS (MX)' },
      { protocolSlug: 'smtp', label: 'SMTP' },
      { protocolSlug: 'tls-ssl', label: 'TLS/SSL' },
      { protocolSlug: 'imap', label: 'IMAP' },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Передача письма своему серверу (Submission)',
        protocolSlug: 'smtp',
        protocolLabel: 'SMTP (порт 587/465)',
        direction: 'Почтовый клиент Алисы → Исходящий сервер a.com',
        packetOrMessage: 'EHLO → AUTH → MAIL FROM:<alice@a.com> → RCPT TO:<bob@b.org> → DATA',
        description:
          'Клиент подключается к серверу своего домена, авторизуется и передаёт «конверт» (адреса отправителя и получателя) и само письмо с заголовками и вложениями.',
        whyItMatters:
          'Отдельный авторизованный порт для клиентов позволяет провайдерам блокировать «прямой» порт 25 у домашних пользователей и бороться со спамом.',
        glossaryTermIds: ['port', 'socket'],
      },
      {
        stepNumber: 2,
        title: 'Поиск почтового сервера получателя по MX',
        protocolSlug: 'dns',
        protocolLabel: 'DNS (MX-запись)',
        direction: 'SMTP-сервер a.com → DNS-резолвер',
        packetOrMessage: 'b.org IN MX? → 10 mx1.b.org, 20 mx2.b.org → A/AAAA mx1.b.org',
        description:
          'Сервер Алисы запрашивает MX-записи домена b.org, сортирует их по приоритету и получает IP-адрес предпочтительного почтового сервера (затем при необходимости пробует резервный).',
        whyItMatters:
          'MX-записи отделяют почту от сайта домена и позволяют настроить резервные серверы: если основной недоступен, письмо уйдёт на запасной.',
        glossaryTermIds: ['dns-records', 'dns-cache', 'ttl'],
      },
      {
        stepNumber: 3,
        title: 'Установка TCP-соединения между почтовыми серверами',
        protocolSlug: 'smtp',
        protocolLabel: 'SMTP (MTA ↔ MTA, порт 25)',
        direction: 'Сервер a.com → Сервер mx1.b.org',
        packetOrMessage: 'TCP :25 → 220 mx1.b.org ESMTP → EHLO a.com',
        description:
          'Исходящий сервер (MTA) открывает соединение на порт 25 принимающего сервера и представляется. В ответ приходит список расширений, среди которых STARTTLS.',
        whyItMatters:
          'Если сервер получателя недоступен, письмо не теряется: оно остаётся в очереди и отправляется повторно в течение нескольких суток.',
        glossaryTermIds: ['handshake', 'rtt-latency-jitter'],
      },
      {
        stepNumber: 4,
        title: 'Шифрование канала между серверами',
        protocolSlug: 'tls-ssl',
        protocolLabel: 'TLS (STARTTLS)',
        direction: 'Сервер a.com ↔ Сервер mx1.b.org',
        packetOrMessage: 'STARTTLS → 220 Ready → TLS 1.3 Handshake → повторный EHLO',
        description:
          'Серверы переключают открытое SMTP-соединение в TLS, обмениваются ключами и (при политике MTA-STS/DANE) проверяют сертификат принимающей стороны.',
        whyItMatters:
          'STARTTLS по умолчанию оппортунистический: злоумышленник на пути может убрать предложение шифрования. Защита от такого downgrade — MTA-STS и DANE.',
        glossaryTermIds: ['certificate-ca', 'symmetric-encryption', 'mitm'],
      },
      {
        stepNumber: 5,
        title: 'Передача письма и антиспам-проверки',
        protocolSlug: 'smtp',
        protocolLabel: 'SMTP + SPF/DKIM/DMARC',
        direction: 'Сервер a.com → Сервер mx1.b.org',
        packetOrMessage: 'MAIL FROM / RCPT TO / DATA (подпись DKIM) → 250 OK queued',
        description:
          'Принимающий сервер проверяет, имеет ли IP отправителя право слать почту за a.com (SPF), корректна ли DKIM-подпись, и применяет политику DMARC. При успехе письмо принимается и кладётся в ящик Боба.',
        whyItMatters:
          'Исходный SMTP не проверяет подлинность отправителя. SPF+DKIM+DMARC — это «надстройка в DNS», которая делает подделку домена заметной.',
        glossaryTermIds: ['digital-signature-hash', 'dns-records', 'ddos-spoofing'],
      },
      {
        stepNumber: 6,
        title: 'Защищённый вход клиента Боба',
        protocolSlug: 'imap',
        protocolLabel: 'IMAP (порт 993)',
        direction: 'Телефон Боба ↔ IMAP-сервер b.org',
        packetOrMessage: 'TLS 1.3 → CAPABILITY → AUTHENTICATE XOAUTH2 → SELECT INBOX',
        description:
          'Почтовое приложение устанавливает TLS-соединение, проходит авторизацию (желательно OAuth2) и открывает папку «Входящие», узнавая счётчик изменений для быстрой синхронизации.',
        whyItMatters:
          'IMAP хранит письма и состояния на сервере: ящик одинаково выглядит на телефоне, ноутбуке и в веб-интерфейсе.',
        glossaryTermIds: ['handshake', 'asymmetric-encryption', 'keep-alive'],
      },
      {
        stepNumber: 7,
        title: 'Мгновенное уведомление о новом письме (IDLE)',
        protocolSlug: 'imap',
        protocolLabel: 'IMAP IDLE',
        direction: 'IMAP-сервер → Телефон Боба',
        packetOrMessage: 'IDLE → * 26 EXISTS (новое письмо) → DONE',
        description:
          'Клиент держит соединение в режиме IDLE. Как только SMTP-сервер положил письмо в ящик, IMAP-сервер сразу присылает событие, не дожидаясь периодического опроса.',
        whyItMatters:
          'Push-уведомления без постоянного опроса экономят заряд батареи и нагрузку на сервер.',
        glossaryTermIds: ['keep-alive', 'rtt-latency-jitter'],
      },
      {
        stepNumber: 8,
        title: 'Загрузка письма и синхронизация флагов',
        protocolSlug: 'imap',
        protocolLabel: 'IMAP FETCH / STORE',
        direction: 'Телефон Боба ↔ IMAP-сервер',
        packetOrMessage: 'UID FETCH 142 (ENVELOPE BODYSTRUCTURE) → UID STORE 142 +FLAGS (\\Seen)',
        description:
          'Сначала загружаются только заголовки и структура письма, тяжёлые вложения — по требованию. После прочтения флаг \\Seen записывается на сервер и мгновенно отражается на всех устройствах.',
        whyItMatters:
          'В отличие от POP3, IMAP не скачивает и не удаляет ящик целиком — сервер остаётся «единым источником правды».',
        glossaryTermIds: ['multiplexing'],
      },
    ],
    takeaways: [
      'SMTP отвечает за доставку (push между серверами), IMAP — за чтение и синхронизацию (pull/idle на устройстве).',
      'DNS критичен дважды: MX определяет, куда доставить письмо, а SPF/DKIM/DMARC в TXT-записях защищают от подделки.',
      'Шифрование между серверами по умолчанию «оппортунистическое» — гарантированную защиту дают MTA-STS и DANE.',
    ],
  },
];
