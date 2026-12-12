import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  Route,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { getComparisonsByProtocol } from '@/entities/comparison';
import {
  OsiBadge,
  PROTOCOLS_DATA,
  ProtocolRelationChip,
  getAllProtocolSlugs,
  getDomainMeta,
  getOsiLayerMeta,
  getProtocolBySlug,
  getProtocolRelations,
  type ProtocolCategory,
} from '@/entities/protocol';
import { getScenariosByProtocol } from '@/entities/scenario';
import { GlossaryText } from '@/features/TermTooltip';
import { cn } from '@/shared/lib';
import { Badge, Card, SectionHeader, type BadgeVariant } from '@/shared/ui';
import { ProtocolStepper } from '@/widgets/ProtocolStepper';
import styles from './page.module.scss';

interface ProtocolPageProps {
  params: Promise<{ slug: string }>;
}

const CATEGORY_VARIANT: Record<ProtocolCategory, BadgeVariant> = {
  Core: 'catCore',
  Application: 'catApplication',
  Security: 'catSecurity',
};

export function generateStaticParams() {
  return getAllProtocolSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProtocolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const protocol = getProtocolBySlug(slug);

  if (!protocol) {
    return {
      title: 'Протокол не найден',
    };
  }

  return {
    title: `${protocol.name} (${protocol.osiLayer}) — ${protocol.fullName}`,
    description: protocol.shortDescription,
  };
}

export default async function ProtocolDetailPage({
  params,
}: ProtocolPageProps) {
  const { slug } = await params;
  const protocol = getProtocolBySlug(slug);

  if (!protocol) {
    notFound();
  }

  const osiMeta = getOsiLayerMeta(protocol.osiLayer);
  const domainMeta = getDomainMeta(protocol.domain);
  const { dependsOn, usedBy } = getProtocolRelations(protocol);
  const relatedScenarios = getScenariosByProtocol(protocol.slug);
  const relatedComparisons = getComparisonsByProtocol(protocol.slug);

  const currentIndex = PROTOCOLS_DATA.findIndex((p) => p.slug === protocol.slug);
  const prevProtocol = currentIndex > 0 ? PROTOCOLS_DATA[currentIndex - 1] : null;
  const nextProtocol =
    currentIndex >= 0 && currentIndex < PROTOCOLS_DATA.length - 1
      ? PROTOCOLS_DATA[currentIndex + 1]
      : null;

  return (
    <article className={styles.page} data-layer={protocol.osiLayer}>
      {/* Хлебные крошки */}
      <nav className={styles.breadcrumbs} aria-label="Навигация по разделу">
        <Link href="/" className={styles.backLink}>
          <ArrowLeft size={16} aria-hidden="true" />
          Каталог всех 39 протоколов
        </Link>
        <span className={styles.domainCrumb}>{domainMeta.label}</span>
      </nav>

      {/* Карточка-паспорт протокола */}
      <header className={styles.hero}>
        <div className={styles.heroBadges}>
          <OsiBadge layer={protocol.osiLayer} showName size="md" />
          <Badge variant={CATEGORY_VARIANT[protocol.category]} size="md">
            {protocol.category}
          </Badge>
          <Badge variant="default" size="md">
            {domainMeta.shortLabel}
          </Badge>
        </div>

        <div className={styles.heroTitleBlock}>
          <h1 className={styles.title}>{protocol.name}</h1>
          <p className={styles.fullName}>{protocol.fullName}</p>
        </div>

        <p className={styles.shortDesc}>
          <GlossaryText text={protocol.shortDescription} />
        </p>

        <dl className={styles.specsGrid}>
          <div className={styles.specItem}>
            <dt className={styles.specLabel}>Уровень OSI</dt>
            <dd className={styles.specValue}>
              {protocol.osiContext ??
                `${osiMeta.id} ${osiMeta.nameRu} (${osiMeta.nameEn}) · PDU: ${osiMeta.pdu}`}
            </dd>
          </div>
          <div className={styles.specItem}>
            <dt className={styles.specLabel}>Транспорт / основа</dt>
            <dd className={styles.specValue}>{protocol.transport}</dd>
          </div>
          <div className={styles.specItem}>
            <dt className={styles.specLabel}>Порт по умолчанию</dt>
            <dd className={styles.specValue}>{protocol.defaultPort}</dd>
          </div>
          <div className={styles.specItem}>
            <dt className={styles.specLabel}>Домен</dt>
            <dd className={styles.specValue}>{domainMeta.label}</dd>
          </div>
        </dl>
      </header>

      {/* Зачем нужен и какую проблему решает */}
      <section className={styles.section} aria-label="Зачем нужен и какую проблему решает">
        <SectionHeader
          eyebrow="Назначение"
          title="Зачем нужен и какую проблему решает"
          description="Наведите или нажмите на подчёркнутые пунктиром термины, чтобы увидеть пояснение из глоссария."
        />
        <Card padding="lg" className={styles.purposeCard}>
          <p className={styles.purposeText}>
            <GlossaryText text={protocol.purpose} />
          </p>

          {protocol.keyFacts.length > 0 && (
            <ul className={styles.factsGrid}>
              {protocol.keyFacts.map((fact, idx) => (
                <li key={idx} className={styles.factItem}>
                  <CheckCircle2
                    size={16}
                    className={styles.factIcon}
                    aria-hidden="true"
                  />
                  <span>
                    <GlossaryText text={fact} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      {/* Пошаговый интерактивный разбор */}
      <section className={styles.section} aria-label="Пошаговый разбор работы">
        <SectionHeader
          eyebrow="Интерактивный разбор"
          title={`Как работает ${protocol.name} шаг за шагом`}
          description="Кликайте по этапам, используйте автопроигрывание или стрелки клавиатуры, чтобы проследить обмен сообщениями."
        />
        <ProtocolStepper
          steps={protocol.steps}
          osiLayer={protocol.osiLayer}
          protocolName={protocol.name}
        />
      </section>

      {/* Связи в сетевом стеке */}
      <section className={styles.section} aria-label="Связи с другими протоколами">
        <SectionHeader
          eyebrow="Стек и инкапсуляция"
          title="Связи с другими протоколами"
          description="На каких протоколах базируется и какие технологии опираются на него выше по стеку."
          action={
            <Link href="/map" className={styles.mapLink}>
              <Layers size={14} aria-hidden="true" />
              Открыть карту OSI
            </Link>
          }
        />

        <div className={styles.relationsGrid}>
          <Card padding="md" className={styles.relationCard}>
            <div className={styles.relationHeading}>
              <h3 className={styles.relationTitle}>
                <ArrowDownLeft size={16} aria-hidden="true" />
                Работает поверх (зависит от)
              </h3>
              <span className={styles.relationSub}>{dependsOn.length}</span>
            </div>
            {dependsOn.length > 0 ? (
              <div className={styles.chipList}>
                {dependsOn.map((dep) => (
                  <ProtocolRelationChip
                    key={dep.slug}
                    protocol={dep}
                    direction="dependsOn"
                  />
                ))}
              </div>
            ) : (
              <p className={styles.emptyRelation}>
                Базовый протокол канального уровня (L2): передаёт кадры напрямую
                по физической среде без нижележащих сетевых протоколов.
              </p>
            )}
          </Card>

          <Card padding="md" className={styles.relationCard}>
            <div className={styles.relationHeading}>
              <h3 className={styles.relationTitle}>
                <ArrowUpRight size={16} aria-hidden="true" />
                Используется в / связан с
              </h3>
              <span className={styles.relationSub}>{usedBy.length}</span>
            </div>
            {usedBy.length > 0 ? (
              <div className={styles.chipList}>
                {usedBy.map((target) => (
                  <ProtocolRelationChip
                    key={target.slug}
                    protocol={target}
                    direction="usedBy"
                  />
                ))}
              </div>
            ) : (
              <p className={styles.emptyRelation}>
                Конечный прикладной протокол: используется напрямую приложениями
                и сервисами без дополнительных обёрток сверху.
              </p>
            )}
          </Card>
        </div>
      </section>

      {/* Безопасность и ограничения */}
      <section className={styles.section} aria-label="Безопасность и ограничения">
        <SectionHeader
          eyebrow="Анализ рисков"
          title="Безопасность, уязвимости и ограничения"
          description="Ключевые угрозы протокола и современные способы защиты или преемники."
        />

        <Card padding="lg" className={styles.securityCard}>
          <p className={styles.securitySummary}>
            <GlossaryText text={protocol.security.summary} />
          </p>

          <div className={styles.securityColumns}>
            <div className={cn(styles.securityBox, styles.vulnBox)}>
              <h3 className={cn(styles.securityBoxTitle, styles.vulnTitle)}>
                <ShieldAlert size={17} aria-hidden="true" />
                Уязвимости и ограничения
              </h3>
              <ul className={styles.securityList}>
                {protocol.security.vulnerabilities.map((item, idx) => (
                  <li key={idx}>
                    <GlossaryText text={item} />
                  </li>
                ))}
              </ul>
            </div>

            <div className={cn(styles.securityBox, styles.mitigationBox)}>
              <h3 className={cn(styles.securityBoxTitle, styles.mitigationTitle)}>
                <ShieldCheck size={17} aria-hidden="true" />
                Защита и современные преемники
              </h3>
              <ul className={styles.securityList}>
                {protocol.security.mitigationsOrSuccessors.map((item, idx) => (
                  <li key={idx}>
                    <GlossaryText text={item} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      </section>

      {/* Связанные сценарии и сравнения */}
      {(relatedScenarios.length > 0 || relatedComparisons.length > 0) && (
        <section className={styles.section} aria-label="Практика и сравнения">
          <SectionHeader
            eyebrow="Контекст"
            title="В сценариях и сравнениях"
            description={`Посмотрите, как ${protocol.name} работает в реальных цепочках и чем отличается от аналогов.`}
          />
          <div className={styles.crossGrid}>
            {relatedScenarios.map((scenario) => (
              <Link
                key={scenario.slug}
                href={`/scenarios?s=${scenario.slug}`}
                className={styles.crossCard}
              >
                <span className={styles.crossKind}>
                  <Route size={13} aria-hidden="true" />
                  Сквозной сценарий
                </span>
                <span className={styles.crossTitle}>{scenario.title}</span>
                <span className={styles.crossSub}>{scenario.subtitle}</span>
              </Link>
            ))}

            {relatedComparisons.map((comparison) => (
              <Link
                key={comparison.slug}
                href={`/comparisons?c=${comparison.slug}`}
                className={styles.crossCard}
              >
                <span className={styles.crossKind}>
                  <Scale size={13} aria-hidden="true" />
                  Сравнение аналогов
                </span>
                <span className={styles.crossTitle}>{comparison.title}</span>
                <span className={styles.crossSub}>
                  {comparison.criteria.length} критериев + выводы
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Последовательная навигация между протоколами */}
      <nav className={styles.pager} aria-label="Предыдущий и следующий протокол">
        {prevProtocol ? (
          <Link
            href={`/protocols/${prevProtocol.slug}`}
            className={styles.pagerCard}
          >
            <span className={styles.pagerLabel}>
              <ArrowLeft size={13} aria-hidden="true" />
              Предыдущий · {prevProtocol.osiLayer}
            </span>
            <span className={styles.pagerTitle}>{prevProtocol.name}</span>
          </Link>
        ) : (
          <span />
        )}

        {nextProtocol ? (
          <Link
            href={`/protocols/${nextProtocol.slug}`}
            className={cn(styles.pagerCard, styles.pagerNext)}
          >
            <span className={styles.pagerLabel}>
              Следующий · {nextProtocol.osiLayer}
              <ArrowRight size={13} aria-hidden="true" />
            </span>
            <span className={styles.pagerTitle}>{nextProtocol.name}</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}
