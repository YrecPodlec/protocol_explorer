import { ACCESS_ROUTING_PROTOCOLS } from './domains/accessRouting';
import { INDUSTRIAL_OT_PROTOCOLS } from './domains/industrialOt';
import { INFRASTRUCTURE_PROTOCOLS } from './domains/infrastructure';
import { MAIL_FILES_PROTOCOLS } from './domains/mailFiles';
import { REALTIME_MEDIA_PROTOCOLS } from './domains/realtimeMedia';
import { SECURITY_VPN_PROTOCOLS } from './domains/securityVpn';
import { TRANSPORT_PROTOCOLS } from './domains/transport';
import { WEB_PROXY_PROTOCOLS } from './domains/webProxy';
import type {
  OsiLayerMeta,
  Protocol,
  ProtocolCategory,
  ProtocolDomainMeta,
} from './types';

export const OSI_LAYERS: ReadonlyArray<OsiLayerMeta> = [
  {
    id: 'L7',
    number: 7,
    nameRu: 'Прикладной',
    nameEn: 'Application',
    pdu: 'Data',
    description: 'Интерфейс взаимодействия приложений с сетью: веб, DNS, почта, файлы, медиа и OT.',
  },
  {
    id: 'L6',
    number: 6,
    nameRu: 'Представления',
    nameEn: 'Presentation',
    pdu: 'Data',
    description: 'Шифрование, криптографическая защита канала и преобразование форматов данных (TLS/SSL).',
  },
  {
    id: 'L5',
    number: 5,
    nameRu: 'Сеансовый',
    nameEn: 'Session',
    pdu: 'Data',
    description: 'Установка, управление и завершение сеансов связи, сигнализация и сеансовое проксирование.',
  },
  {
    id: 'L4',
    number: 4,
    nameRu: 'Транспортный',
    nameEn: 'Transport',
    pdu: 'Segment / Datagram',
    description: 'Сквозная доставка между процессами по портам, управление потоком, надёжность и мультиплексирование.',
  },
  {
    id: 'L3',
    number: 3,
    nameRu: 'Сетевой',
    nameEn: 'Network',
    pdu: 'Packet',
    description: 'Логическая IP-адресация, межсетевая маршрутизация, диагностика, мультикаст и L3-туннели.',
  },
  {
    id: 'L2',
    number: 2,
    nameRu: 'Канальный',
    nameEn: 'Data Link',
    pdu: 'Frame',
    description: 'Передача кадров внутри локального сегмента по MAC-адресам, защита радиоэфира и доступ провайдера.',
  },
];

export const PROTOCOL_DOMAINS: ReadonlyArray<ProtocolDomainMeta> = [
  {
    id: 'access-routing',
    label: 'Доступ к сети и маршрутизация (L2–L3)',
    shortLabel: 'Доступ и маршрутизация',
    description: 'Физическое и беспроводное подключение, IP-адресация, диагностика и глобальная маршрутизация.',
  },
  {
    id: 'transport',
    label: 'Транспорт (L4)',
    shortLabel: 'Транспорт',
    description: 'Базовые механизмы доставки данных между приложениями: надёжность, скорость и потоки.',
  },
  {
    id: 'infrastructure',
    label: 'Сетевая инфраструктура и доступ',
    shortLabel: 'Инфраструктура',
    description: 'Разрешение имён, автоматическая настройка IP, точное время и авторизация доступа к сети.',
  },
  {
    id: 'web-proxy',
    label: 'Веб и проксирование',
    shortLabel: 'Веб и прокси',
    description: 'Протоколы веба, двустороннего обмена в браузере, прямого и обратного проксирования.',
  },
  {
    id: 'realtime-media',
    label: 'Потоковое видео, голос и реальное время',
    shortLabel: 'Видео и голос',
    description: 'Видеозвонки в браузере, IP-телефония, видеонаблюдение и приём прямых трансляций.',
  },
  {
    id: 'mail-files',
    label: 'Почта и передача файлов',
    shortLabel: 'Почта и файлы',
    description: 'Отправка и синхронизация электронной почты, загрузка файлов и сетевые диски.',
  },
  {
    id: 'security-vpn',
    label: 'Шифрование, удалённый доступ и VPN',
    shortLabel: 'Защита и VPN',
    description: 'Криптографическая защита каналов, удалённое администрирование и защищённые VPN-туннели.',
  },
  {
    id: 'industrial-ot',
    label: 'Промышленные сети (OT)',
    shortLabel: 'Промышленные (OT)',
    description: 'Протоколы промышленной автоматизации, датчиков, ПЛК и SCADA-систем.',
  },
];

export const PROTOCOL_CATEGORIES: ReadonlyArray<{
  id: ProtocolCategory;
  label: string;
}> = [
  { id: 'Core', label: 'Core' },
  { id: 'Application', label: 'Application' },
  { id: 'Security', label: 'Security' },
];

export const PROTOCOLS_DATA: ReadonlyArray<Protocol> = [
  ...ACCESS_ROUTING_PROTOCOLS,
  ...TRANSPORT_PROTOCOLS,
  ...INFRASTRUCTURE_PROTOCOLS,
  ...WEB_PROXY_PROTOCOLS,
  ...REALTIME_MEDIA_PROTOCOLS,
  ...MAIL_FILES_PROTOCOLS,
  ...SECURITY_VPN_PROTOCOLS,
  ...INDUSTRIAL_OT_PROTOCOLS,
];
