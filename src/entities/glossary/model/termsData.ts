import type { GlossaryCategoryMeta, GlossaryTerm } from './types';

export const GLOSSARY_CATEGORIES: ReadonlyArray<GlossaryCategoryMeta> = [
  {
    id: 'architecture',
    label: 'Архитектура и стек',
    description: 'Модели уровней, инкапсуляция и единицы передачи данных (PDU).',
  },
  {
    id: 'addressing',
    label: 'Адресация и маршрутизация',
    description: 'IP/MAC-адреса, подсети, NAT, ARP, TTL, MTU и маршрутизация.',
  },
  {
    id: 'transport',
    label: 'Транспорт и доставка',
    description: 'Рукопожатия, подтверждения, окна, задержки и мультиплексирование.',
  },
  {
    id: 'security',
    label: 'Криптография и защита',
    description: 'Шифрование, сертификаты, подписи, туннели и сетевые атаки.',
  },
  {
    id: 'infrastructure',
    label: 'Инфраструктура и доступ',
    description: 'DNS, прокси, балансировка, межсетевые экраны и 802.1X.',
  },
  {
    id: 'media-ot',
    label: 'Реальное время и OT',
    description: 'Обход NAT для медиапотоков, Wi-Fi-идентификаторы и промышленный опрос.',
  },
];

export const GLOSSARY_TERMS: ReadonlyArray<GlossaryTerm> = [
  // =========================================================================
  // 1. Архитектура и стек
  // =========================================================================
  {
    id: 'osi-model',
    term: 'Модель OSI',
    englishTerm: 'Open Systems Interconnection',
    aliases: ['OSI', 'модель OSI', 'уровень OSI', 'уровни OSI', 'стек OSI'],
    category: 'architecture',
    shortDefinition:
      'Эталонная 7-уровневая модель, описывающая, как данные проходят от приложения до физической среды передачи и обратно.',
    fullExplanation:
      'Модель OSI делит сетевое взаимодействие на 7 независимых уровней: L1 Физический (биты и сигналы), L2 Канальный (Ethernet/Wi-Fi, MAC-адреса), L3 Сетевой (IP-адреса и маршрутизация), L4 Транспортный (TCP/UDP, порты и надёжность), L5 Сеансовый, L6 Представления (кодирование, шифрование) и L7 Прикладной (HTTP, DNS, SMTP). Разделение позволяет менять один слой (например, перейти с кабеля на Wi-Fi), не переписывая приложения.',
    example:
      'L7 HTTP → L6 TLS → L4 TCP → L3 IP → L2 Ethernet → L1 медный кабель / оптоволокно',
    relatedTerms: ['tcp-ip-model', 'encapsulation', 'pdu-frame-packet-segment'],
    relatedProtocols: ['ethernet', 'ip', 'tcp', 'tls-ssl', 'http'],
  },
  {
    id: 'tcp-ip-model',
    term: 'Стек TCP/IP',
    englishTerm: 'TCP/IP Model (DoD Model)',
    aliases: ['TCP/IP', 'стек TCP/IP', 'модель TCP/IP'],
    category: 'architecture',
    shortDefinition:
      'Практическая 4-уровневая архитектура интернета, объединяющая верхние слои OSI в один прикладной уровень.',
    fullExplanation:
      'В отличие от теоретической 7-уровневой модели OSI, реальный интернет построен на стеке TCP/IP: уровень сетевого доступа (L1–L2), межсетевой уровень (IP), транспортный уровень (TCP/UDP/QUIC) и прикладной уровень (объединяет L5–L7 OSI). На практике инженеры часто пользуются нумерацией OSI (L2, L3, L4, L7), описывая протоколы стека TCP/IP.',
    example:
      'Уровень доступа (Ethernet) → Интернет (IPv4/IPv6) → Транспорт (TCP/UDP) → Приложения (HTTPS, DNS)',
    relatedTerms: ['osi-model', 'encapsulation'],
    relatedProtocols: ['ip', 'ipv6', 'tcp', 'udp'],
  },
  {
    id: 'encapsulation',
    term: 'Инкапсуляция',
    englishTerm: 'Encapsulation',
    aliases: ['инкапсуляция', 'инкапсулируется', 'декапсуляция', 'Encapsulation'],
    category: 'architecture',
    shortDefinition:
      'Последовательное «оборачивание» данных заголовками каждого нижележащего уровня стека перед отправкой по сети.',
    fullExplanation:
      'Когда браузер отправляет HTTP-запрос, каждый уровень добавляет свой служебный заголовок (а на L2 — ещё и контрольную сумму в хвосте). Транспортный уровень добавляет порты, сетевой — IP-адреса, канальный — MAC-адреса. Получатель выполняет обратный процесс (декапсуляцию), снимая заголовки снизу вверх. Именно благодаря инкапсуляции работают VPN-туннели и PPPoE.',
    example:
      '[Eth Hdr | [IP Hdr | [TCP Hdr | [TLS | HTTP GET /]] ] | FCS]',
    relatedTerms: ['osi-model', 'pdu-frame-packet-segment', 'vpn-tunnel'],
    relatedProtocols: ['ethernet', 'ip', 'tcp', 'pppoe', 'wireguard'],
  },
  {
    id: 'pdu-frame-packet-segment',
    term: 'Фрейм, пакет и сегмент',
    englishTerm: 'PDU — Frame / Packet / Segment / Datagram',
    aliases: [
      'PDU',
      'фрейм',
      'кадр',
      'пакет',
      'сегмент',
      'дейтаграмма',
      'Frame',
      'Packet',
      'Segment',
      'Datagram',
    ],
    category: 'architecture',
    shortDefinition:
      'Названия блока данных (PDU) на разных уровнях модели OSI: сегмент/дейтаграмма на L4, пакет на L3, фрейм на L2.',
    fullExplanation:
      'Хотя в разговорной речи всё часто называют «пакетами», технически каждый уровень оперирует своей единицей данных (Protocol Data Unit): на L4 это сегмент (Segment в TCP) или дейтаграмма (Datagram в UDP), на L3 — IP-пакет (Packet), на L2 — кадр/фрейм (Frame), а на L1 — поток битов. Различие важно при анализе трафика и расчёте размеров заголовков (MTU/MSS).',
    example:
      'L4 TCP Segment (MSS 1460 Б) → L3 IP Packet (+20 Б) → L2 Ethernet Frame (+18 Б = 1518 Б)',
    relatedTerms: ['encapsulation', 'osi-model', 'mtu-mss'],
    relatedProtocols: ['ethernet', 'ip', 'tcp', 'udp'],
  },

  // =========================================================================
  // 2. Адресация и маршрутизация
  // =========================================================================
  {
    id: 'ip-address',
    term: 'IP-адрес',
    englishTerm: 'Internet Protocol Address',
    aliases: ['IP-адрес', 'IPv4-адрес', 'IPv6-адрес', 'IP-адресация'],
    category: 'addressing',
    shortDefinition:
      'Уникальный логический адрес сетевого интерфейса на уровне L3, позволяющий доставлять пакеты между разными сетями.',
    fullExplanation:
      'IP-адрес состоит из части сети (префикса) и части хоста. В IPv4 он имеет длину 32 бита (около 4,3 млрд адресов, например `192.168.1.10`), чего уже не хватает — поэтому используются приватные сети и NAT. В IPv6 длина увеличена до 128 бит (`2001:db8::1`), что обеспечивает практически неисчерпаемое адресное пространство без обязательного NAT.',
    example: 'IPv4: 93.184.216.34 | IPv6: 2606:2800:220:1:248:1893:25c8:1946',
    relatedTerms: ['mac-address', 'subnet-cidr', 'nat', 'arp'],
    relatedProtocols: ['ip', 'ipv6', 'dhcp', 'dns'],
  },
  {
    id: 'mac-address',
    term: 'MAC-адрес',
    englishTerm: 'Media Access Control Address',
    aliases: ['MAC-адрес', 'MAC', 'физический адрес', 'аппаратный адрес'],
    category: 'addressing',
    shortDefinition:
      '48-битный аппаратный идентификатор сетевой карты на канальном уровне (L2), действующий только внутри локального сегмента.',
    fullExplanation:
      'MAC-адрес записывается как 6 пар шестнадцатеричных символов (первые 3 байта — код производителя OUI). Коммутаторы (switch) используют MAC-адреса для пересылки фреймов внутри локальной сети. При прохождении через маршрутизатор исходный и целевой MAC-адреса перезаписываются на каждом переходе (хопе), тогда как IP-адреса отправителя и получателя остаются прежними.',
    example: '00:1A:2B:3C:4D:5E (Broadcast: FF:FF:FF:FF:FF:FF)',
    relatedTerms: ['ip-address', 'arp', 'vlan'],
    relatedProtocols: ['ethernet', 'wifi-wpa2', 'wpa3', 'dhcp'],
  },
  {
    id: 'subnet-cidr',
    term: 'Подсеть и маска CIDR',
    englishTerm: 'Subnet & Classless Inter-Domain Routing',
    aliases: ['CIDR', 'подсеть', 'маска подсети', 'префикс сети', 'Subnet'],
    category: 'addressing',
    shortDefinition:
      'Способ разбиения адресного пространства на логические сети с помощью префикса вида `/24`, указывающего длину сетевой части адреса.',
    fullExplanation:
      'Нотация CIDR (например, `10.0.1.0/24`) указывает, сколько старших битов IP-адреса относятся к номеру сети, а оставшиеся биты выделяются под устройства внутри неё. Узел сравнивает свой IP и IP назначения через маску: если сеть совпадает — отправляет напрямую по L2 (через ARP), если нет — пересылает пакет на шлюз по умолчанию.',
    example:
      '192.168.1.0/24 = маска 255.255.255.0 (254 доступных хоста: .1 – .254)',
    relatedTerms: ['ip-address', 'routing-table', 'autonomous-system'],
    relatedProtocols: ['ip', 'ipv6', 'bgp', 'dhcp'],
  },
  {
    id: 'port',
    term: 'Сетевой порт',
    englishTerm: 'Network Port (L4)',
    aliases: ['порт', 'порты', 'TCP-порт', 'UDP-порт', 'номер порта'],
    category: 'addressing',
    shortDefinition:
      '16-битное число (0–65535) на транспортном уровне, позволяющее одной машине одновременно обслуживать множество разных приложений.',
    fullExplanation:
      'IP-адрес приводит пакет к конкретному компьютеру, а порт — к конкретной программе внутри него. Диапазон делится на хорошо известные порты (0–1023: HTTP 80, HTTPS 443, SSH 22, DNS 53), зарегистрированные (1024–49151) и эфемерные/динамические (49152–65535), которые ОС временно выдаёт клиентским исходящим соединениям.',
    example: 'Клиент 192.168.1.5:51432 → Сервер 93.184.216.34:443',
    relatedTerms: ['socket', 'nat', 'ip-address'],
    relatedProtocols: ['tcp', 'udp', 'quic', 'http', 'https', 'ssh'],
  },
  {
    id: 'socket',
    term: 'Сокет',
    englishTerm: 'Network Socket (5-Tuple)',
    aliases: ['сокет', 'сокеты', 'Socket', '5-tuple'],
    category: 'addressing',
    shortDefinition:
      'Программная конечная точка сетевого соединения, задаваемая комбинацией IP-адреса, порта и транспортного протокола.',
    fullExplanation:
      'Операционная система идентифицирует активное TCP/UDP-соединение по «пятёрке» (5-tuple): протокол, локальный IP, локальный порт, удалённый IP и удалённый порт. Благодаря этому один веб-сервер на одном порту `443` может одновременно держать десятки тысяч независимых соединений с разными клиентами.',
    example: '(TCP, 192.168.1.12:54321, 142.250.74.14:443)',
    relatedTerms: ['port', 'ip-address', 'keep-alive'],
    relatedProtocols: ['tcp', 'udp', 'websocket'],
  },
  {
    id: 'nat',
    term: 'NAT',
    englishTerm: 'Network Address Translation',
    aliases: ['NAT', 'PAT', 'NAPT', 'трансляция адресов', 'CGNAT'],
    category: 'addressing',
    shortDefinition:
      'Механизм подмены приватных IP-адресов локальной сети на публичный IP-адрес маршрутизатора при выходе в интернет.',
    fullExplanation:
      'Из-за нехватки адресов IPv4 домашние и корпоративные сети используют приватные диапазоны (`192.168.x.x`, `10.x.x.x`). При отправке пакета в интернет роутер заменяет локальный IP и исходный порт на свой внешний IP и уникальный порт (PAT/NAPT), записывая соответствие в таблицу трансляции. Это экономит адреса, но усложняет прямые P2P-соединения (для их обхода нужны STUN/TURN/ICE).',
    example:
      '192.168.0.15:52001 → [Роутер NAT] → 203.0.113.7:41022 → интернет',
    relatedTerms: ['ip-address', 'port', 'stun-turn-ice', 'firewall-acl'],
    relatedProtocols: ['ip', 'ipv6', 'webrtc', 'sip'],
  },
  {
    id: 'arp',
    term: 'ARP / NDP',
    englishTerm: 'Address Resolution Protocol / Neighbor Discovery',
    aliases: ['ARP', 'ARP-кэш', 'ARP-таблица', 'NDP', 'Neighbor Discovery'],
    category: 'addressing',
    shortDefinition:
      'Протокол определения MAC-адреса устройства в локальной сети по его известному IP-адресу.',
    fullExplanation:
      'Чтобы отправить IP-пакет соседу или шлюзу по умолчанию, устройству нужен его MAC-адрес для заголовка Ethernet. В IPv4 узел рассылает широковещательный запрос ARP (`Кто имеет IP 192.168.1.1? Скажите мне свой MAC`), владелец отвечает и результат сохраняется в ARP-кэше. В IPv6 вместо ARP работает протокол NDP поверх ICMPv6, использующий более эффективный multicast.',
    example:
      'ARP Request (Broadcast): Who has 192.168.1.1? → ARP Reply: 192.168.1.1 is at d4:6e:0e:12:ab:34',
    relatedTerms: ['mac-address', 'ip-address', 'unicast-multicast-broadcast', 'ddos-spoofing'],
    relatedProtocols: ['ethernet', 'ip', 'ipv6', 'icmp'],
  },
  {
    id: 'ttl',
    term: 'TTL',
    englishTerm: 'Time To Live / Hop Limit',
    aliases: ['TTL', 'Time To Live', 'Hop Limit', 'время жизни'],
    category: 'addressing',
    shortDefinition:
      'Счётчик максимального числа переходов (маршрутизаторов) для IP-пакета или время жизни записи в DNS-кэше.',
    fullExplanation:
      'В IPv4 поле TTL (в IPv6 называется Hop Limit) уменьшается на 1 каждым маршрутизатором. Когда оно достигает 0, пакет уничтожается, а отправителю возвращается сообщение ICMP Time Exceeded — это защищает сеть от бесконечных петель маршрутизации и лежит в основе утилиты `traceroute`. В DNS термин TTL означает время в секундах, в течение которого резолвер может хранить ответ в кэше.',
    example: 'IP TTL=64 (Linux) / 128 (Windows) | DNS TTL=300 сек (5 минут)',
    relatedTerms: ['routing-table', 'dns-cache'],
    relatedProtocols: ['ip', 'ipv6', 'icmp', 'dns'],
  },
  {
    id: 'mtu-mss',
    term: 'MTU и MSS',
    englishTerm: 'Maximum Transmission Unit / Maximum Segment Size',
    aliases: ['MTU', 'MSS', 'Path MTU', 'PMTUD'],
    category: 'addressing',
    shortDefinition:
      'MTU — максимальный размер IP-пакета для канала (обычно 1500 байт в Ethernet), MSS — максимальный объём полезных данных в одном TCP-сегменте.',
    fullExplanation:
      'Каждый канальный протокол ограничивает размер кадра: для стандартного Ethernet полезная нагрузка (MTU) составляет 1500 байт. Вычитая 20 байт заголовка IPv4 и 20 байт TCP, получаем MSS = 1460 байт. При использовании PPPoE (-8 байт) или VPN-туннелей (WireGuard/IPsec) доступный MTU снижается; чтобы избежать фрагментации, узлы согласуют MSS при рукопожатии или применяют Path MTU Discovery.',
    example: 'Ethernet MTU = 1500 Б | PPPoE MTU = 1492 Б | WireGuard MTU = 1420 Б',
    relatedTerms: ['fragmentation', 'pdu-frame-packet-segment', 'vpn-tunnel'],
    relatedProtocols: ['ethernet', 'pppoe', 'ip', 'ipv6', 'tcp', 'icmp', 'wireguard'],
  },
  {
    id: 'fragmentation',
    term: 'Фрагментация пакетов',
    englishTerm: 'IP Fragmentation',
    aliases: ['фрагментация', 'DF-флаг', 'Don\'t Fragment', 'IP Fragmentation'],
    category: 'addressing',
    shortDefinition:
      'Разделение слишком большого IP-пакета на несколько меньших фрагментов, если его размер превышает MTU очередного участка сети.',
    fullExplanation:
      'В IPv4 промежуточные маршрутизаторы могут дробить пакеты (если не выставлен флаг `DF` — Don\'t Fragment), а собирает их только конечный получатель. Потеря даже одного фрагмента делает весь исходный пакет бесполезным и снижает производительность. Поэтому в IPv6 фрагментация на маршрутизаторах запрещена: её выполняет исключительно отправитель на основе ICMPv6 Packet Too Big.',
    example: 'Пакет 2000 Б → Фрагмент 1 (1480 Б, MF=1) + Фрагмент 2 (520 Б, MF=0)',
    relatedTerms: ['mtu-mss', 'pdu-frame-packet-segment'],
    relatedProtocols: ['ip', 'ipv6', 'icmp', 'udp'],
  },
  {
    id: 'unicast-multicast-broadcast',
    term: 'Unicast, Multicast, Broadcast и Anycast',
    englishTerm: 'Transmission Modes',
    aliases: ['Unicast', 'Multicast', 'Broadcast', 'Anycast', 'широковещательный', 'мультикаст'],
    category: 'addressing',
    shortDefinition:
      'Четыре модели адресации доставки трафика: одному получателю, группе подписчиков, всем в сегменте или ближайшему узлу.',
    fullExplanation:
      'Unicast — передача «один к одному» (основа HTTP/TCP). Broadcast — «один ко всем» в пределах локальной подсети (DHCP Discover, ARP в IPv4; в IPv6 отсутствует). Multicast — «один ко многим» только тем, кто подписался на группу (IPTV, управление группами через IGMP). Anycast — один IP назначен множеству серверов по всему миру, а BGP направляет пользователя к ближайшему (корневые DNS, CDN).',
    example: 'Broadcast: 255.255.255.255 | Multicast IPv4: 224.0.0.0/4 | Anycast DNS: 1.1.1.1',
    relatedTerms: ['arp', 'autonomous-system'],
    relatedProtocols: ['igmp', 'dhcp', 'bgp', 'dns', 'ipv6'],
  },
  {
    id: 'routing-table',
    term: 'Таблица маршрутизации и шлюз',
    englishTerm: 'Routing Table & Default Gateway',
    aliases: ['маршрутизация', 'таблица маршрутизации', 'шлюз по умолчанию', 'Default Gateway', 'хоп'],
    category: 'addressing',
    shortDefinition:
      'Набор правил на узле или маршрутизаторе, определяющий, через какой интерфейс и на какой следующий узел (next hop) отправить IP-пакет.',
    fullExplanation:
      'Получив IP-пакет, маршрутизатор ищет в таблице маршрутизации наиболее специфичное совпадение с IP получателя (Longest Prefix Match). Если точного маршрута нет, срабатывает маршрут по умолчанию (`0.0.0.0/0` или `::/0`), отправляющий пакет на шлюз по умолчанию (Default Gateway). В масштабе интернета такие таблицы динамически строятся протоколом BGP.',
    example: '0.0.0.0/0 via 192.168.1.1 dev eth0 | 10.20.0.0/16 via 10.0.0.2',
    relatedTerms: ['subnet-cidr', 'autonomous-system', 'ttl'],
    relatedProtocols: ['ip', 'ipv6', 'bgp', 'dhcp'],
  },
  {
    id: 'autonomous-system',
    term: 'Автономная система (AS)',
    englishTerm: 'Autonomous System',
    aliases: ['AS', 'ASN', 'автономная система', 'пиринг', 'Autonomous System'],
    category: 'addressing',
    shortDefinition:
      'Крупная сеть или группа сетей под единым административным управлением (провайдер, облако, CDN), имеющая уникальный номер ASN.',
    fullExplanation:
      'Интернет представляет собой граф из десятков тысяч автономных систем (например, AS13335 — Cloudflare, AS15169 — Google). Внутри AS используются внутренние протоколы маршрутизации (OSPF, IS-IS), а на границах между AS маршруты и политики обмена трафиком согласуются с помощью протокола BGP.',
    example: 'AS15169 (Google) ↔ BGP-сессия ↔ AS12389 (Ростелеком)',
    relatedTerms: ['routing-table', 'subnet-cidr', 'unicast-multicast-broadcast'],
    relatedProtocols: ['bgp', 'ip', 'ipv6'],
  },
  {
    id: 'vlan',
    term: 'VLAN',
    englishTerm: 'Virtual Local Area Network (IEEE 802.1Q)',
    aliases: ['VLAN', '802.1Q', 'виртуальная локальная сеть', 'тегирование трафика'],
    category: 'addressing',
    shortDefinition:
      'Логическое разделение одной физической локальной сети на несколько изолированных широковещательных доменов на уровне L2.',
    fullExplanation:
      'Стандарт IEEE 802.1Q добавляет в заголовок Ethernet-фрейма 4-байтовый тег с номером VLAN (1–4094). Это позволяет на одном коммутаторе безопасно разделить, например, гостевой Wi-Fi, офисные ПК, IP-телефоны и промышленные контроллеры (OT), чтобы трафик между ними проходил только через маршрутизатор и межсетевой экран.',
    example: 'VLAN 10 (Офис) | VLAN 20 (Гости Wi-Fi) | VLAN 99 (Управление/OT)',
    relatedTerms: ['mac-address', 'firewall-acl', 'aaa-8021x'],
    relatedProtocols: ['ethernet', 'radius', 'modbus'],
  },

  // =========================================================================
  // 3. Транспорт и доставка
  // =========================================================================
  {
    id: 'handshake',
    term: 'Рукопожатие (Handshake)',
    englishTerm: 'Three-way Handshake / TLS Handshake',
    aliases: [
      'Handshake',
      'рукопожатие',
      'Three-way handshake',
      'тройное рукопожатие',
      'SYN/ACK',
      'Client Hello',
    ],
    category: 'transport',
    shortDefinition:
      'Начальный обмен служебными сообщениями между клиентом и сервером для согласования параметров соединения перед передачей данных.',
    fullExplanation:
      'В TCP тройное рукопожатие (`SYN → SYN-ACK → ACK`) синхронизирует начальные номера последовательностей (ISN) и проверяет двустороннюю достижимость, занимая 1 RTT. Поверх TCP при HTTPS дополнительно проходит TLS Handshake (`ClientHello → ServerHello`, проверка сертификата, выработка сеансовых ключей). QUIC объединяет транспортное и криптографическое рукопожатия в 1 RTT (или 0-RTT при повторном визите).',
    example: 'TCP: Client —[SYN]→ Server —[SYN, ACK]→ Client —[ACK]→ Server',
    relatedTerms: ['ack-sack', 'rtt-latency-jitter', 'diffie-hellman-pfs'],
    relatedProtocols: ['tcp', 'tls-ssl', 'quic', 'ssh', 'wireguard'],
  },
  {
    id: 'ack-sack',
    term: 'ACK и SACK',
    englishTerm: 'Acknowledgment & Selective Acknowledgment',
    aliases: ['ACK', 'SACK', 'подтверждение доставки', 'ретрансляция', 'retransmission'],
    category: 'transport',
    shortDefinition:
      'Механизм подтверждения успешно полученных байтов (ACK) и выборочного указания полученных фрагментов при потерях (SACK).',
    fullExplanation:
      'Чтобы гарантировать доставку в ненадёжной IP-сети, получатель отправляет флаг `ACK` с номером следующего ожидаемого байта. Если пакет потерялся, отправитель повторно посылает данные по таймауту или после 3 дублирующихся ACK (Fast Retransmit). Расширение SACK позволяет сообщить, какие именно блоки после «дырки» уже дошли, чтобы не пересылать лишнее.',
    example: 'Получено 1..1000 и 2001..3000 → ACK=1001, SACK=[2001-3000]',
    relatedTerms: ['handshake', 'flow-control-window', 'congestion-control'],
    relatedProtocols: ['tcp', 'quic'],
  },
  {
    id: 'flow-control-window',
    term: 'Управление потоком и скользящее окно',
    englishTerm: 'Flow Control & Sliding Window',
    aliases: ['скользящее окно', 'Sliding Window', 'Flow Control', 'rwnd', 'управление потоком'],
    category: 'transport',
    shortDefinition:
      'Механизм, не позволяющий быстрому отправителю переполнить буфер приёма медленного получателя.',
    fullExplanation:
      'В каждом TCP-сегменте получатель указывает размер свободного места в своём буфере (`Window Size / rwnd`). Отправитель может держать «в полёте» (без ожидания ACK на каждый сегмент) объём данных не больше этого окна. По мере подтверждения старых байтов окно «скользит» вперёд, позволяя полностью утилизировать скоростной канал.',
    example: 'Если rwnd = 65535 Б (или больше с Window Scaling), отправитель шлёт серию сегментов без пауз.',
    relatedTerms: ['ack-sack', 'congestion-control', 'rtt-latency-jitter'],
    relatedProtocols: ['tcp', 'quic'],
  },
  {
    id: 'congestion-control',
    term: 'Контроль перегрузки',
    englishTerm: 'Congestion Control (cwnd, CUBIC, BBR)',
    aliases: ['контроль перегрузки', 'Congestion Control', 'cwnd', 'Slow Start', 'BBR', 'CUBIC'],
    category: 'transport',
    shortDefinition:
      'Алгоритмы адаптации скорости отправки данных под реальную пропускную способность сети, чтобы не вызывать заторы на маршрутизаторах.',
    fullExplanation:
      'В отличие от Flow Control (защита получателя), Congestion Control защищает саму сеть. Соединение начинает с небольшого окна перегрузки (`cwnd`) и экспоненциально разгоняется в фазе Slow Start. При обнаружении потерь (CUBIC/Reno) или роста задержки (BBR) скорость автоматически снижается, обеспечивая честное распределение канала между всеми пользователями.',
    example: 'Фактический предел отправки = min(rwnd получателя, cwnd сети)',
    relatedTerms: ['flow-control-window', 'ack-sack', 'rtt-latency-jitter'],
    relatedProtocols: ['tcp', 'quic', 'webrtc'],
  },
  {
    id: 'head-of-line-blocking',
    term: 'Блокировка начала очереди (HoL)',
    englishTerm: 'Head-of-Line Blocking',
    aliases: ['Head-of-Line Blocking', 'HoL', 'HoL-блокировка', 'блокировка очереди'],
    category: 'transport',
    shortDefinition:
      'Ситуация, когда потеря одного пакета или медленный запрос задерживает обработку всех последующих данных в том же соединении.',
    fullExplanation:
      'В HTTP/1.1 один медленный ответ блокировал очередь на прикладном уровне. HTTP/2 ввёл мультиплексирование потоков поверх одного TCP-соединения, но проблема осталась на уровне L4: TCP гарантирует строгий порядок байтов, поэтому потеря одного пакета замораживает доставку всех параллельных потоков. QUIC решил эту проблему, реализовав независимые потоки поверх UDP.',
    example:
      'Потеря пакета потока #1 в TCP тормозит потоки #2 и #3; в QUIC потоки #2 и #3 продолжают работу.',
    relatedTerms: ['multiplexing', 'ack-sack'],
    relatedProtocols: ['tcp', 'quic', 'http', 'https'],
  },
  {
    id: 'multiplexing',
    term: 'Мультиплексирование потоков',
    englishTerm: 'Stream Multiplexing',
    aliases: ['мультиплексирование', 'Multiplexing', 'независимые потоки'],
    category: 'transport',
    shortDefinition:
      'Одновременная передача нескольких независимых логических потоков данных внутри одного сетевого соединения.',
    fullExplanation:
      'Вместо открытия 6 отдельных TCP-соединений для загрузки HTML, CSS, JS и картинок, современные протоколы (HTTP/2, QUIC, SSH) разбивают данные на пронумерованные кадры/потоки и чередуют их в одном соединении. Это экономит память, уменьшает число рукопожатий и ускоряет загрузку страниц.',
    example: 'Одно соединение QUIC несёт одновременно Stream 1 (HTML), Stream 3 (CSS), Stream 5 (API JSON).',
    relatedTerms: ['head-of-line-blocking', 'keep-alive'],
    relatedProtocols: ['quic', 'http', 'https', 'ssh'],
  },
  {
    id: 'rtt-latency-jitter',
    term: 'RTT, задержка и джиттер',
    englishTerm: 'Round-Trip Time, Latency & Jitter',
    aliases: ['RTT', '0-RTT', '1-RTT', 'Latency', 'Jitter', 'джиттер', 'задержка'],
    category: 'transport',
    shortDefinition:
      'RTT — время прохождения сигнала туда и обратно; Latency — односторонняя задержка; Jitter — нестабильность (разброс) задержек между пакетами.',
    fullExplanation:
      'Высокий RTT напрямую замедляет установку соединений (каждый этап рукопожатия стоит 1 RTT). Для веб-страниц критичен общий RTT, а для голоса и видео в реальном времени (WebRTC, SIP) ещё опаснее джиттер: если пакеты приходят неравномерно, звук «заикается». Для сглаживания джиттера используются jitter-буферы.',
    example: 'Ping 35 мс → RTT = 35 мс; колебания 30–80 мс → высокий jitter.',
    relatedTerms: ['handshake', 'congestion-control'],
    relatedProtocols: ['icmp', 'tcp', 'udp', 'quic', 'webrtc', 'ntp'],
  },
  {
    id: 'keep-alive',
    term: 'Постоянное соединение (Keep-Alive)',
    englishTerm: 'Persistent Connection / Keep-Alive',
    aliases: ['Keep-Alive', 'постоянное соединение', 'heartbeat', 'ping/pong'],
    category: 'transport',
    shortDefinition:
      'Повторное использование уже открытого соединения для множества запросов и периодические проверочные пакеты для поддержания сессии живой.',
    fullExplanation:
      'В HTTP/1.1 и выше заголовок Keep-Alive позволяет не выполнять TCP+TLS рукопожатие заново для каждого ресурса на странице. На транспортном уровне и в протоколах реального времени (WebSocket Ping/Pong, TCP Keepalive, WireGuard PersistentKeepalive) короткие проверочные сообщения помогают вовремя заметить обрыв связи и не дать NAT-маршрутизатору закрыть запись о соединении по таймауту.',
    example: 'HTTP/1.1 Connection: keep-alive | WireGuard PersistentKeepalive = 25',
    relatedTerms: ['handshake', 'socket', 'nat'],
    relatedProtocols: ['http', 'https', 'tcp', 'websocket', 'wireguard'],
  },

  // =========================================================================
  // 4. Криптография и защита
  // =========================================================================
  {
    id: 'symmetric-encryption',
    term: 'Симметричное шифрование',
    englishTerm: 'Symmetric Encryption (AES-GCM, ChaCha20-Poly1305)',
    aliases: ['симметричное шифрование', 'AES', 'AES-GCM', 'ChaCha20', 'AEAD', 'сеансовый ключ'],
    category: 'security',
    shortDefinition:
      'Шифрование и расшифровка данных одним и тем же общим секретным ключом — очень быстрое и пригодное для больших объёмов трафика.',
    fullExplanation:
      'Современные сетевые протоколы (TLS 1.3, WireGuard, SSH, WPA3) используют алгоритмы AEAD (Authenticated Encryption with Associated Data) — например, `AES-256-GCM` или `ChaCha20-Poly1305`. Они одновременно обеспечивают конфиденциальность и проверку целостности каждого пакета. Главная сложность — безопасно доставить общий ключ обеим сторонам — решается асимметричным обменом ключами.',
    example: 'TLS 1.3 cipher suite: TLS_AES_128_GCM_SHA256 или TLS_CHACHA20_POLY1305_SHA256',
    relatedTerms: ['asymmetric-encryption', 'diffie-hellman-pfs', 'digital-signature-hash'],
    relatedProtocols: ['tls-ssl', 'wireguard', 'ipsec', 'ssh', 'wpa3'],
  },
  {
    id: 'asymmetric-encryption',
    term: 'Асимметричное шифрование',
    englishTerm: 'Asymmetric / Public-Key Cryptography (RSA, ECC)',
    aliases: ['асимметричное шифрование', 'открытый ключ', 'приватный ключ', 'RSA', 'ECC', 'Ed25519'],
    category: 'security',
    shortDefinition:
      'Криптография с парой математически связанных ключей: открытым (можно публиковать всем) и закрытым (хранится в строгом секрете).',
    fullExplanation:
      'Асимметричные алгоритмы (RSA, эллиптические кривые ECDSA/Ed25519) работают в сотни раз медленнее симметричных, поэтому ими не шифруют весь трафик. Их используют на этапе установки соединения для аутентификации сервера/клиента (цифровые подписи) и безопасного согласования временного симметричного ключа.',
    example: 'SSH-аутентификация по паре ключей id_ed25519 (приватный) + id_ed25519.pub (публичный).',
    relatedTerms: ['symmetric-encryption', 'certificate-ca', 'diffie-hellman-pfs', 'digital-signature-hash'],
    relatedProtocols: ['tls-ssl', 'ssh', 'dnssec', 'wireguard'],
  },
  {
    id: 'diffie-hellman-pfs',
    term: 'Обмен ключами Диффи — Хеллмана и PFS',
    englishTerm: 'Diffie-Hellman (ECDH) & Perfect Forward Secrecy',
    aliases: ['Диффи — Хеллман', 'ECDH', 'X25519', 'PFS', 'Forward Secrecy', 'прямая секретность'],
    category: 'security',
    shortDefinition:
      'Протокол выработки общего секрета по открытому каналу связи с одноразовыми ключами, обеспечивающий прямую секретность (PFS).',
    fullExplanation:
      'При обмене ECDHE (Elliptic-Curve Diffie-Hellman Ephemeral) клиент и сервер генерируют одноразовые ключевые пары на каждую сессию и вычисляют общий секрет, не передавая его по сети. Даже если злоумышленник записывал весь зашифрованный трафик и спустя годы украл приватный ключ сертификата сервера, он не сможет расшифровать прошлые сессии — это и есть свойство Forward Secrecy (PFS).',
    example: 'TLS 1.3 и WireGuard используют эллиптическую кривую X25519 для эфемерного обмена ключами.',
    relatedTerms: ['symmetric-encryption', 'asymmetric-encryption', 'handshake'],
    relatedProtocols: ['tls-ssl', 'wireguard', 'ssh', 'wpa3', 'ipsec'],
  },
  {
    id: 'certificate-ca',
    term: 'Цифровой сертификат и CA',
    englishTerm: 'X.509 Certificate & Certificate Authority (PKI)',
    aliases: ['сертификат', 'TLS-сертификат', 'CA', 'удостоверяющий центр', 'X.509', 'PKI', 'цепочка доверия'],
    category: 'security',
    shortDefinition:
      'Электронный документ, связывающий доменное имя с открытым ключом сервера и заверенный подписью доверенного удостоверяющего центра (CA).',
    fullExplanation:
      'Шифрование само по себе не защищает от подмены собеседника. Чтобы браузер убедился, что перед ним настоящий `bank.example`, а не перехватчик, сервер предъявляет X.509-сертификат. Браузер проверяет цепочку подписей вплоть до корневого сертификата CA (Let\'s Encrypt, DigiCert и др.), встроенного в ОС/браузер, срок действия и совпадение домена (SAN).',
    example: 'Root CA (в ОС) → Intermediate CA → Сертификат сайта *.example.com',
    relatedTerms: ['asymmetric-encryption', 'digital-signature-hash', 'mitm'],
    relatedProtocols: ['tls-ssl', 'https', 'radius', 'ipsec'],
  },
  {
    id: 'digital-signature-hash',
    term: 'Хеширование и цифровая подпись',
    englishTerm: 'Cryptographic Hash, HMAC & Digital Signature',
    aliases: ['цифровая подпись', 'хеш', 'SHA-256', 'HMAC', 'целостность данных'],
    category: 'security',
    shortDefinition:
      'Криптографический «отпечаток» данных (хеш) и его шифрование приватным ключом для доказательства авторства и неизменности сообщения.',
    fullExplanation:
      'Криптографическая хеш-функция (например, SHA-256) превращает любые данные в строку фиксированной длины так, что изменение одного бита полностью меняет результат. Цифровая подпись — это подписание хеша приватным ключом отправителя: любой обладатель открытого ключа может проверить подпись и убедиться, что данные не были подделаны в пути (используется в TLS, DNSSEC, SSH).',
    example: 'DNSSEC подписывает DNS-записи (RRSIG), чтобы атакующий не мог подменить IP сайта.',
    relatedTerms: ['asymmetric-encryption', 'certificate-ca'],
    relatedProtocols: ['dnssec', 'tls-ssl', 'ssh', 'ipsec'],
  },
  {
    id: 'mitm',
    term: 'Атака «человек посередине» (MITM)',
    englishTerm: 'Man-in-the-Middle Attack',
    aliases: ['MITM', 'Man-in-the-Middle', 'перехват трафика', 'атака посредника'],
    category: 'security',
    shortDefinition:
      'Скрытое вклинивание атакующего в канал связи между клиентом и сервером для прослушивания или подмены передаваемых данных.',
    fullExplanation:
      'В открытой Wi-Fi-сети или при подмене ARP/DNS злоумышленник может направить трафик жертвы через свой узел. Если используется незашифрованный протокол (HTTP, FTP, Telnet, обычный DNS), атакующий видит пароли и может внедрять вредоносный код на лету. Надёжную защиту дают сквозное шифрование и строгая проверка подлинности (HTTPS/TLS, SSH-отпечатки, DNSSEC/DoH).',
    example: 'Клиент → [Злоумышленник читает/меняет HTTP] → Сервер',
    relatedTerms: ['certificate-ca', 'ddos-spoofing', 'vpn-tunnel'],
    relatedProtocols: ['http', 'https', 'tls-ssl', 'doh', 'dnssec', 'wifi-wpa2', 'captive-portal'],
  },
  {
    id: 'ddos-spoofing',
    term: 'Спуфинг и DDoS-атаки',
    englishTerm: 'IP/ARP Spoofing & Distributed Denial of Service',
    aliases: ['спуфинг', 'Spoofing', 'DDoS', 'SYN Flood', 'усиление атак', 'Amplification'],
    category: 'security',
    shortDefinition:
      'Спуфинг — подделка адреса отправителя (IP/MAC/DNS); DDoS — перегрузка сервиса лавиной запросов с множества узлов.',
    fullExplanation:
      'В протоколах без проверки источника (UDP, ICMP, старый ARP) злоумышленник может подставить в заголовок чужой IP-адрес (IP Spoofing). Это используется в атаках с усилением (DNS/NTP Amplification), когда короткий запрос с поддельным адресом жертвы вызывает огромный ответ на неё, а также в SYN Flood (исчерпание очереди полуоткрытых TCP-соединений).',
    example: 'SYN Flood: миллионы пакетов SYN без финального ACK → защита через SYN Cookies.',
    relatedTerms: ['mitm', 'arp', 'firewall-acl'],
    relatedProtocols: ['tcp', 'udp', 'dns', 'ntp', 'icmp', 'bgp'],
  },
  {
    id: 'vpn-tunnel',
    term: 'VPN-туннель',
    englishTerm: 'Virtual Private Network Tunnel',
    aliases: ['VPN', 'VPN-туннель', 'туннелирование', 'Tunnel'],
    category: 'security',
    shortDefinition:
      'Зашифрованный логический канал поверх публичной сети, инкапсулирующий исходные IP-пакеты внутри защищённых пакетов.',
    fullExplanation:
      'VPN создаёт виртуальный сетевой интерфейс на устройстве. Все исходящие IP-пакеты шифруются, подписываются и помещаются как полезная нагрузка внутрь внешнего UDP/IP-пакета (например, в WireGuard или IPsec), отправляемого на VPN-шлюз. Для внешнего наблюдателя виден только зашифрованный поток между клиентом и сервером VPN, а локальные сети можно безопасно объединять через интернет.',
    example: '[Внешний IP | UDP | WireGuard шифр([Внутренний IP | TCP | Данные])]',
    relatedTerms: ['encapsulation', 'mtu-mss', 'symmetric-encryption'],
    relatedProtocols: ['wireguard', 'ipsec', 'ssh'],
  },

  // =========================================================================
  // 5. Инфраструктура и доступ
  // =========================================================================
  {
    id: 'dns-cache',
    term: 'DNS-кэш и резолвер',
    englishTerm: 'DNS Cache & Recursive Resolver',
    aliases: ['DNS-кэш', 'резолвер', 'рекурсивный резолвер', 'DNS Resolver'],
    category: 'infrastructure',
    shortDefinition:
      'Промежуточный сервер и локальная память ОС/браузера, сохраняющие уже найденные IP-адреса доменов на время их TTL.',
    fullExplanation:
      'Чтобы браузеру не приходилось каждый раз опрашивать корневые DNS-серверы по всему миру, запросы сначала проверяются в кэше браузера, ОС и рекурсивного резолвера (провайдера или публичного вроде `1.1.1.1` / `8.8.8.8`). Если свежая запись есть в кэше — ответ возвращается за пару миллисекунд; если нет — резолвер рекурсивно проходит иерархию Root → TLD → Authoritative.',
    example: 'Браузер → Кэш ОС → Резолвер (1.1.1.1) → [промах] → Root → .com → NS домена',
    relatedTerms: ['dns-records', 'ttl'],
    relatedProtocols: ['dns', 'doh', 'dnssec'],
  },
  {
    id: 'dns-records',
    term: 'DNS-записи (A, AAAA, CNAME, MX, TXT)',
    englishTerm: 'DNS Resource Records',
    aliases: ['DNS-записи', 'MX-запись', 'A-запись', 'AAAA-запись', 'CNAME', 'TXT', 'NS-запись'],
    category: 'infrastructure',
    shortDefinition:
      'Типизированные записи в зоне домена, указывающие IP-адреса, почтовые серверы, псевдонимы и служебную информацию.',
    fullExplanation:
      'Система DNS хранит не только соответствие имени и IPv4 (`A`) или IPv6 (`AAAA`). Запись `CNAME` создаёт псевдоним на другой домен, `MX` указывает приоритетные почтовые серверы для приёма писем по SMTP, `NS` задаёт авторитетные серверы зоны, а `TXT` используется для антиспам-проверок (SPF, DKIM, DMARC) и подтверждения владения доменом.',
    example: 'example.com. IN A 93.184.216.34 | example.com. IN MX 10 mail.example.com.',
    relatedTerms: ['dns-cache', 'ip-address'],
    relatedProtocols: ['dns', 'smtp', 'dnssec'],
  },
  {
    id: 'proxy',
    term: 'Прокси-сервер',
    englishTerm: 'Forward Proxy & Reverse Proxy',
    aliases: ['прокси', 'прокси-сервер', 'Forward Proxy', 'прямой прокси', 'обратный прокси'],
    category: 'infrastructure',
    shortDefinition:
      'Сервер-посредник, принимающий запросы и пересылающий их дальше от своего имени — на стороне клиента (Forward) или сервера (Reverse).',
    fullExplanation:
      'Прямой прокси (HTTP Proxy, SOCKS5) работает в интересах клиента: скрывает его IP, обходит сетевые ограничения, фильтрует и кэширует исходящий трафик. Обратный прокси (Reverse Proxy — Nginx, Envoy, Cloudflare) стоит перед бэкенд-серверами: принимает весь входящий трафик, завершает TLS-шифрование, защищает от атак и распределяет запросы между внутренними узлами.',
    example: 'Forward: Клиент → Прокси → Интернет | Reverse: Клиент → Nginx → Бэкенд 1..N',
    relatedTerms: ['load-balancer', 'firewall-acl', 'vpn-tunnel'],
    relatedProtocols: ['http-proxy', 'socks5', 'reverse-proxy', 'http', 'https'],
  },
  {
    id: 'load-balancer',
    term: 'Балансировщик нагрузки',
    englishTerm: 'Load Balancer (L4 / L7)',
    aliases: ['балансировщик', 'балансировка нагрузки', 'Load Balancer', 'Health Check'],
    category: 'infrastructure',
    shortDefinition:
      'Узел, распределяющий входящие соединения или HTTP-запросы между пулом серверов для отказоустойчивости и масштабирования.',
    fullExplanation:
      'Балансировщик на уровне L4 перенаправляет TCP/UDP-пакеты с минимальной задержкой, не заглядывая в содержимое. Балансировщик L7 (часто совмещённый с Reverse Proxy) читает HTTP-пути, заголовки и куки, умеет маршрутизировать `/api` и `/static` на разные кластеры и автоматически исключает упавшие серверы по результатам Health Check.',
    example: 'Алгоритмы: Round Robin, Least Connections, IP Hash.',
    relatedTerms: ['proxy', 'keep-alive'],
    relatedProtocols: ['reverse-proxy', 'http', 'https', 'tcp'],
  },
  {
    id: 'firewall-acl',
    term: 'Межсетевой экран и ACL',
    englishTerm: 'Firewall, Stateful Inspection & Access Control List',
    aliases: ['фаервол', 'брандмауэр', 'межсетевой экран', 'Firewall', 'ACL', 'Stateful'],
    category: 'infrastructure',
    shortDefinition:
      'Система фильтрации сетевого трафика по правилам (IP, порты, протоколы и состояние соединений) для защиты периметра сети.',
    fullExplanation:
      'Простые списки доступа (ACL) проверяют каждый пакет независимо (Stateless). Современные межсетевые экраны (Stateful Firewall) отслеживают таблицу активных соединений — например, разрешают исходящий HTTPS-трафик и автоматически пропускают ответные пакеты, блокируя любые нежелательные входящие подключения извне.',
    example: 'ALLOW TCP any → 10.0.0.5:443 | DENY TCP any → 10.0.0.5:22 (кроме VPN-подсети)',
    relatedTerms: ['nat', 'vlan', 'ddos-spoofing'],
    relatedProtocols: ['ip', 'tcp', 'udp', 'ipsec', 'modbus'],
  },
  {
    id: 'aaa-8021x',
    term: 'AAA и стандарт 802.1X',
    englishTerm: 'Authentication, Authorization, Accounting & IEEE 802.1X',
    aliases: ['AAA', '802.1X', 'EAP', 'Supplicant', 'аутентификация в сети'],
    category: 'infrastructure',
    shortDefinition:
      'Архитектура контроля доступа к сети (кто ты, что тебе можно, учёт активности) и стандарт проверки устройств на порту коммутатора или точке доступа.',
    fullExplanation:
      'В корпоративных Wi-Fi и проводных сетях стандарт IEEE 802.1X блокирует весь трафик нового устройства до прохождения проверки. Клиент (Supplicant) передаёт учётные данные или сертификат через точку доступа/коммутатор (Authenticator) на сервер AAA (обычно RADIUS) с помощью протокола EAP. Только после подтверждения порт открывается и назначается нужный VLAN.',
    example: 'Ноутбук (Supplicant) → Точка доступа (802.1X) → RADIUS-сервер (AAA)',
    relatedTerms: ['certificate-ca', 'vlan', 'ssid-bssid'],
    relatedProtocols: ['radius', 'wifi-wpa2', 'wpa3', 'ethernet'],
  },

  // =========================================================================
  // 6. Реальное время, Wi-Fi и промышленные сети (OT)
  // =========================================================================
  {
    id: 'stun-turn-ice',
    term: 'STUN, TURN и ICE',
    englishTerm: 'NAT Traversal for Real-Time P2P',
    aliases: ['STUN', 'TURN', 'ICE', 'ICE-кандидаты', 'обход NAT'],
    category: 'media-ot',
    shortDefinition:
      'Набор механизмов, позволяющих двум устройствам за NAT установить прямое P2P-соединение для аудио/видео или переключиться на ретранслятор.',
    fullExplanation:
      'Когда два браузера хотят созвониться по WebRTC, оба обычно скрыты за NAT. Сервер STUN помогает каждому узлу узнать свой внешний IP и порт. Фреймворк ICE собирает все возможные сетевые адреса («кандидаты») и пробует пробить прямой канал (UDP Hole Punching). Если строгий корпоративный NAT/фаервол блокирует P2P, ICE автоматически задействует сервер TURN как надёжный ретранслятор медиатрафика.',
    example: 'ICE пробует: 1) Host (LAN) → 2) Server Reflexive (STUN) → 3) Relayed (TURN)',
    relatedTerms: ['nat', 'dtls-srtp', 'rtt-latency-jitter'],
    relatedProtocols: ['webrtc', 'sip', 'udp'],
  },
  {
    id: 'dtls-srtp',
    term: 'DTLS и SRTP',
    englishTerm: 'Datagram TLS & Secure Real-time Transport Protocol',
    aliases: ['DTLS', 'SRTP', 'RTP', 'RTCP', 'шифрование медиа'],
    category: 'media-ot',
    shortDefinition:
      'DTLS — адаптация TLS для датаграмм UDP; SRTP — защищённый транспорт для потоков аудио и видео в реальном времени.',
    fullExplanation:
      'Обычный TLS требует надёжного упорядоченного TCP и ломается при потере пакетов. DTLS адаптирует рукопожатие TLS для работы поверх UDP с учётом потерь и переупорядочивания. В WebRTC с помощью DTLS стороны согласуют ключи шифрования, а сами кадры видео и голоса передаются по SRTP (зашифрованный RTP) с минимальной задержкой и защитой от повторов.',
    example: 'WebRTC медиастек: Аудио/Видео → SRTP (ключи из DTLS) → ICE/UDP → IP',
    relatedTerms: ['stun-turn-ice', 'symmetric-encryption', 'rtt-latency-jitter'],
    relatedProtocols: ['webrtc', 'sip', 'rtsp', 'udp', 'tls-ssl'],
  },
  {
    id: 'ssid-bssid',
    term: 'SSID, BSSID и точка доступа (AP)',
    englishTerm: 'Service Set Identifier & Access Point',
    aliases: ['SSID', 'BSSID', 'Access Point', 'точка доступа', 'Beacon', '4-Way Handshake'],
    category: 'media-ot',
    shortDefinition:
      'SSID — видимое имя Wi-Fi сети; BSSID — MAC-адрес конкретной радиоточки доступа (AP), вещающей эту сеть.',
    fullExplanation:
      'Точка доступа Wi-Fi регулярно рассылает служебные кадры Beacon с именем сети (SSID) и поддерживаемыми стандартами шифрования (WPA2/WPA3). В крупном офисе или отеле десятки точек доступа могут вещать один и тот же SSID, но у каждой свой уникальный BSSID — благодаря этому клиентское устройство умеет плавно переключаться между точками (роуминг).',
    example: 'SSID: "Hotel_Guest_WiFi" | BSSID: a4:2b:8c:10:44:f1 (5 ГГц, канал 36)',
    relatedTerms: ['mac-address', 'aaa-8021x'],
    relatedProtocols: ['wifi-wpa2', 'wpa3', 'captive-portal', 'dhcp'],
  },
  {
    id: 'polling-master-slave',
    term: 'Циклический опрос (Polling) и OT-сети',
    englishTerm: 'Master/Slave (Client/Server) Polling & Operational Technology',
    aliases: ['Polling', 'циклический опрос', 'Master/Slave', 'ПЛК', 'PLC', 'SCADA', 'OT', 'регистры'],
    category: 'media-ot',
    shortDefinition:
      'Модель промышленной связи, где ведущий контроллер (Master/Client) по очереди опрашивает датчики и приводы (Slave/Server), читая или записывая их регистры.',
    fullExplanation:
      'В промышленных сетях автоматизации (OT — Operational Technology: заводы, энергетика, вентиляция) на первом месте предсказуемость и простота, а не пропускная способность. В протоколах вроде Modbus подчинённые устройства (ПЛК, датчики) не передают данные сами по себе — они отвечают только на чёткий запрос мастера по адресу устройства и номеру регистра памяти. Из-за отсутствия встроенной аутентификации OT-сети строго изолируют от интернета.',
    example: 'SCADA (Client) → Read Holding Registers (FC 03, addr 40001) → ПЛК (Server)',
    relatedTerms: ['vlan', 'firewall-acl'],
    relatedProtocols: ['modbus', 'tcp', 'ethernet'],
  },
];
