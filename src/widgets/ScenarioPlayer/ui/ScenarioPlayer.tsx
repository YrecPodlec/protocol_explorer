'use client';

import { Fragment, useEffect, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Lightbulb,
  Mail,
  Pause,
  Play,
  RotateCcw,
  Terminal,
  Video,
  Wifi,
  type LucideIcon,
} from 'lucide-react';
import { getGlossaryTermById } from '@/entities/glossary';
import { OsiBadge, getProtocolBySlug, type OsiLayer } from '@/entities/protocol';
import type { Scenario, ScenarioIcon } from '@/entities/scenario';
import { GlossaryText } from '@/features/TermTooltip';
import { cn } from '@/shared/lib';
import { Button, SectionHeader } from '@/shared/ui';
import styles from './ScenarioPlayer.module.scss';

export interface ScenarioPlayerProps {
  scenarios: ReadonlyArray<Scenario>;
}

const ICON_MAP: Record<ScenarioIcon, LucideIcon> = {
  globe: Globe,
  wifi: Wifi,
  video: Video,
  mail: Mail,
};

const AUTOPLAY_MS = 5000;

interface ParsedFlow {
  nodes: string[];
  bidirectional: boolean;
}

function parseDirection(direction: string): ParsedFlow {
  if (direction.includes('↔')) {
    return {
      nodes: direction.split('↔').map((s) => s.trim()).filter(Boolean),
      bidirectional: true,
    };
  }
  if (direction.includes('→')) {
    return {
      nodes: direction.split('→').map((s) => s.trim()).filter(Boolean),
      bidirectional: false,
    };
  }
  return { nodes: [direction], bidirectional: false };
}

export function ScenarioPlayer({ scenarios }: ScenarioPlayerProps) {
  const searchParams = useSearchParams();
  const requestedSlug = searchParams.get('s');

  const initialScenarioSlug =
    scenarios.find((s) => s.slug === requestedSlug)?.slug ??
    scenarios[0]?.slug ??
    '';

  const [selectedSlug, setSelectedSlug] = useState(initialScenarioSlug);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const scenario =
    scenarios.find((s) => s.slug === selectedSlug) ?? scenarios[0];

  const totalSteps = scenario?.steps.length ?? 0;
  const activeStep = scenario?.steps[stepIndex] ?? scenario?.steps[0];

  useEffect(() => {
    if (!isPlaying || totalSteps <= 1) return;

    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [isPlaying, totalSteps]);

  if (!scenario || !activeStep) return null;

  const activeProtocol = getProtocolBySlug(activeStep.protocolSlug);
  const activeLayer: OsiLayer = activeProtocol?.osiLayer ?? 'L7';
  const progressPercent = ((stepIndex + 1) / totalSteps) * 100;
  const flow = parseDirection(activeStep.direction);

  const handleSelectScenario = (slug: string) => {
    setSelectedSlug(slug);
    setStepIndex(0);
    setIsPlaying(false);
  };

  const goToStep = (next: number) => {
    setIsPlaying(false);
    setStepIndex(Math.max(0, Math.min(totalSteps - 1, next)));
  };

  const togglePlay = () => {
    if (!isPlaying && stepIndex >= totalSteps - 1) {
      setStepIndex(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const jumpToChainProtocol = (protocolSlug: string) => {
    const idx = scenario.steps.findIndex((s) => s.protocolSlug === protocolSlug);
    if (idx >= 0) goToStep(idx);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToStep(stepIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToStep(stepIndex - 1);
    }
  };

  const stepTerms = (activeStep.glossaryTermIds ?? [])
    .map((id) => getGlossaryTermById(id))
    .filter((term): term is NonNullable<typeof term> => Boolean(term));

  return (
    <div className={styles.page} onKeyDown={handleKeyDown}>
      <SectionHeader
        as="h1"
        eyebrow="Практические цепочки"
        title="Сквозные сетевые сценарии"
        description="Проследите шаг за шагом, как протоколы разных уровней OSI взаимодействуют в реальных задачах — от открытия сайта до браузерного видеозвонка."
      />

      {/* Переключатель 4 сценариев */}
      <div className={styles.selectorGrid} role="tablist" aria-label="Выбор сценария">
        {scenarios.map((item) => {
          const isActive = item.slug === scenario.slug;
          const Icon = ICON_MAP[item.icon];

          return (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={cn(
                styles.scenarioCard,
                isActive && styles.scenarioCardActive,
              )}
              onClick={() => handleSelectScenario(item.slug)}
            >
              {isActive && (
                <motion.span
                  layoutId="active-scenario-card"
                  className={styles.scenarioCardBg}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <div className={styles.scenarioCardTop}>
                <span className={styles.scenarioIcon} aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span className={styles.scenarioStepsCount}>
                  {item.steps.length} шагов
                </span>
              </div>
              <span className={styles.scenarioTitle}>{item.title}</span>
              <span className={styles.scenarioChainSub}>{item.subtitle}</span>
            </button>
          );
        })}
      </div>

      {/* Обзор сценария и интерактивная цепочка протоколов */}
      <section className={styles.overviewCard} aria-label="Цепочка протоколов сценария">
        <div className={styles.overviewHeader}>
          <h2 className={styles.overviewTitle}>{scenario.title}</h2>
          <p className={styles.overviewDesc}>
            <GlossaryText text={scenario.summary} />
          </p>
        </div>

        <div className={styles.chainTrack} aria-label="Последовательность протоколов">
          {scenario.chain.map((chainItem, idx) => {
            const proto = getProtocolBySlug(chainItem.protocolSlug);
            const isHighlighted =
              activeStep.protocolSlug === chainItem.protocolSlug;

            return (
              <Fragment key={`${chainItem.protocolSlug}-${idx}`}>
                <button
                  type="button"
                  data-layer={proto?.osiLayer ?? 'L7'}
                  className={cn(
                    styles.chainNode,
                    isHighlighted && styles.chainNodeActive,
                  )}
                  onClick={() => jumpToChainProtocol(chainItem.protocolSlug)}
                  title={`Перейти к шагу протокола ${chainItem.label}`}
                >
                  <span className={styles.chainDot} aria-hidden="true" />
                  <span>{chainItem.label}</span>
                </button>
                {idx < scenario.chain.length - 1 && (
                  <ArrowRight
                    size={14}
                    className={styles.chainArrow}
                    aria-hidden="true"
                  />
                )}
              </Fragment>
            );
          })}
        </div>
      </section>

      {/* Управление проигрывателем */}
      <div className={styles.toolbar}>
        <div className={styles.progressWrap}>
          <span className={styles.stepCounter}>
            Шаг {String(stepIndex + 1).padStart(2, '0')} /{' '}
            {String(totalSteps).padStart(2, '0')}
          </span>
          <div className={styles.progressTrack} aria-hidden="true">
            <motion.div
              className={styles.progressFill}
              initial={false}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>

        <div className={styles.toolbarActions}>
          <Button
            variant={isPlaying ? 'subtle' : 'primary'}
            size="sm"
            leftIcon={isPlaying ? <Pause size={14} /> : <Play size={14} />}
            onClick={togglePlay}
          >
            {isPlaying ? 'Пауза' : 'Проиграть'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => goToStep(0)}
            disabled={stepIndex === 0 && !isPlaying}
            aria-label="Начать сначала"
          >
            <RotateCcw size={14} />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={stepIndex === 0}
            onClick={() => goToStep(stepIndex - 1)}
            aria-label="Предыдущий шаг"
          >
            <ChevronLeft size={16} />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={stepIndex >= totalSteps - 1}
            onClick={() => goToStep(stepIndex + 1)}
            aria-label="Следующий шаг"
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>

      {/* Таймлайн + активный этап */}
      <div className={styles.playerBody}>
        <ol className={styles.timeline} aria-label="Шаги сценария">
          {scenario.steps.map((step, idx) => {
            const proto = getProtocolBySlug(step.protocolSlug);
            const isActive = idx === stepIndex;
            const isCompleted = idx < stepIndex;

            return (
              <li key={step.stepNumber}>
                <button
                  type="button"
                  data-layer={proto?.osiLayer ?? 'L7'}
                  aria-current={isActive ? 'step' : undefined}
                  className={cn(
                    styles.timelineBtn,
                    isActive && styles.timelineBtnActive,
                    isCompleted && styles.timelineBtnCompleted,
                  )}
                  onClick={() => goToStep(idx)}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`scenario-step-${scenario.slug}`}
                      className={styles.timelineActiveBg}
                      transition={{ type: 'spring', stiffness: 440, damping: 36 }}
                    />
                  )}
                  <span className={styles.timelineNum} aria-hidden="true">
                    {isCompleted ? (
                      <Check size={13} strokeWidth={2.5} />
                    ) : (
                      String(step.stepNumber).padStart(2, '0')
                    )}
                  </span>
                  <span className={styles.timelineContent}>
                    <span className={styles.timelineTop}>
                      <span className={styles.timelineProto}>
                        {step.protocolLabel ?? proto?.name ?? step.protocolSlug}
                      </span>
                    </span>
                    <span className={styles.timelineTitle}>{step.title}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <AnimatePresence mode="wait">
          <motion.article
            key={`${scenario.slug}-${activeStep.stepNumber}`}
            data-layer={activeLayer}
            className={styles.stage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            aria-live="polite"
          >
            <div className={styles.stageTop}>
              <div className={styles.stageProtoGroup}>
                <OsiBadge layer={activeLayer} showName size="sm" />
                {activeProtocol && (
                  <Link
                    href={`/protocols/${activeProtocol.slug}`}
                    className={styles.stageProtoLink}
                  >
                    {activeStep.protocolLabel ?? activeProtocol.name}
                    <ExternalLink size={12} aria-hidden="true" />
                  </Link>
                )}
              </div>
              <span className={styles.stepCounter}>
                Этап {activeStep.stepNumber} / {totalSteps}
              </span>
            </div>

            <h3 className={styles.stageTitle}>{activeStep.title}</h3>

            {/* Визуализация направления */}
            <div className={styles.flowBox} aria-label={`Направление: ${activeStep.direction}`}>
              {flow.nodes.map((node, nodeIdx) => (
                <Fragment key={`${node}-${nodeIdx}`}>
                  <span className={styles.flowNode}>{node}</span>
                  {nodeIdx < flow.nodes.length - 1 && (
                    <span className={styles.flowLink} aria-hidden="true">
                      <span className={styles.flowLine} />
                      <motion.span
                        className={styles.flowPulse}
                        initial={{ left: '6%', opacity: 0.3 }}
                        animate={
                          flow.bidirectional
                            ? {
                                left: ['6%', '86%', '6%'],
                                opacity: [0.4, 1, 0.4],
                              }
                            : {
                                left: ['6%', '88%'],
                                opacity: [0.3, 1, 0.2],
                              }
                        }
                        transition={{
                          duration: flow.bidirectional ? 2.4 : 1.6,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                      />
                      {flow.bidirectional ? (
                        <ArrowLeftRight size={15} className={styles.flowArrowIcon} />
                      ) : (
                        <ArrowRight size={15} className={styles.flowArrowIcon} />
                      )}
                    </span>
                  )}
                </Fragment>
              ))}
            </div>

            {activeStep.packetOrMessage && (
              <div className={styles.packetBox}>
                <span className={styles.packetLabel}>
                  <Terminal size={13} aria-hidden="true" />
                  Что летит по сети
                </span>
                <code className={styles.packetCode}>
                  {activeStep.packetOrMessage}
                </code>
              </div>
            )}

            <p className={styles.stageText}>
              <GlossaryText text={activeStep.description} />
            </p>

            <div className={styles.whyBox}>
              <span className={styles.whyHeader}>
                <Lightbulb size={15} aria-hidden="true" />
                Почему этот шаг важен
              </span>
              <p className={styles.whyText}>
                <GlossaryText text={activeStep.whyItMatters} />
              </p>
            </div>

            {stepTerms.length > 0 && (
              <div className={styles.termsRow}>
                <span className={styles.termsLabel}>Термины шага:</span>
                {stepTerms.map((term) => (
                  <Link
                    key={term.id}
                    href={`/glossary#${term.id}`}
                    className={styles.termLink}
                  >
                    <BookOpen size={12} aria-hidden="true" />
                    {term.term}
                  </Link>
                ))}
              </div>
            )}

            <div className={styles.stageFooter}>
              <Button
                variant="secondary"
                size="sm"
                disabled={stepIndex === 0}
                leftIcon={<ChevronLeft size={15} />}
                onClick={() => goToStep(stepIndex - 1)}
              >
                Назад
              </Button>
              <span className={styles.keyboardHint}>
                Клавиши <kbd>←</kbd> <kbd>→</kbd> для переключения
              </span>
              <Button
                variant={stepIndex < totalSteps - 1 ? 'primary' : 'secondary'}
                size="sm"
                disabled={stepIndex >= totalSteps - 1}
                rightIcon={<ChevronRight size={15} />}
                onClick={() => goToStep(stepIndex + 1)}
              >
                Далее
              </Button>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>

      {/* Главные выводы сценария */}
      <section className={styles.takeawaysCard} aria-label="Главные выводы">
        <h3 className={styles.takeawaysTitle}>
          Главные выводы по сценарию «{scenario.title}»
        </h3>
        <ul className={styles.takeawaysList}>
          {scenario.takeaways.map((point, idx) => (
            <li key={idx} className={styles.takeawayItem}>
              <CheckCircle2
                size={16}
                className={styles.takeawayIcon}
                aria-hidden="true"
              />
              <span>
                <GlossaryText text={point} />
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
