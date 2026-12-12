'use client';

import { Fragment, useEffect, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Pause,
  Play,
  Terminal,
} from 'lucide-react';
import type { OsiLayer, ProtocolStep } from '@/entities/protocol';
import { GlossaryText } from '@/features/TermTooltip';
import { cn } from '@/shared/lib';
import { Button } from '@/shared/ui';
import styles from './ProtocolStepper.module.scss';

export interface ProtocolStepperProps {
  steps: ReadonlyArray<ProtocolStep>;
  osiLayer: OsiLayer;
  protocolName: string;
}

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

const AUTOPLAY_INTERVAL_MS = 4500;

export function ProtocolStepper({
  steps,
  osiLayer,
  protocolName,
}: ProtocolStepperProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const total = steps.length;
  const activeStep = steps[activeIndex] ?? steps[0];
  const progressPercent = total > 0 ? ((activeIndex + 1) / total) * 100 : 0;

  useEffect(() => {
    if (!isPlaying || total <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        if (prev >= total - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPlaying, total]);

  if (!activeStep) return null;

  const flow = parseDirection(activeStep.direction);

  const goTo = (index: number) => {
    setIsPlaying(false);
    setActiveIndex(Math.max(0, Math.min(total - 1, index)));
  };

  const togglePlay = () => {
    if (!isPlaying && activeIndex >= total - 1) {
      setActiveIndex(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(activeIndex - 1);
    }
  };

  return (
    <div
      className={styles.stepper}
      data-layer={osiLayer}
      onKeyDown={handleKeyDown}
    >
      {/* Панель прогресса и управления */}
      <div className={styles.toolbar}>
        <div className={styles.progressWrap}>
          <span className={styles.stepCounter}>
            Шаг {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(total).padStart(2, '0')}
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
            variant={isPlaying ? 'subtle' : 'secondary'}
            size="sm"
            leftIcon={isPlaying ? <Pause size={14} /> : <Play size={14} />}
            onClick={togglePlay}
            aria-label={
              isPlaying
                ? 'Остановить автопереключение шагов'
                : 'Запустить автопереключение шагов'
            }
          >
            {isPlaying ? 'Пауза' : 'Авто'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={activeIndex === 0}
            onClick={() => goTo(activeIndex - 1)}
            aria-label="Предыдущий шаг"
          >
            <ChevronLeft size={16} />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={activeIndex >= total - 1}
            onClick={() => goTo(activeIndex + 1)}
            aria-label="Следующий шаг"
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>

      {/* Основная сетка: список шагов + детальный инспектор */}
      <div className={styles.layout}>
        <ol
          className={styles.stepList}
          aria-label={`Этапы работы ${protocolName}`}
        >
          {steps.map((step, index) => {
            const isActive = index === activeIndex;
            const isCompleted = index < activeIndex;

            return (
              <li key={step.stepNumber}>
                <button
                  type="button"
                  aria-current={isActive ? 'step' : undefined}
                  className={cn(
                    styles.stepButton,
                    isActive && styles.stepButtonActive,
                    isCompleted && styles.stepButtonCompleted,
                  )}
                  onClick={() => goTo(index)}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`stepper-active-${protocolName}`}
                      className={styles.stepActiveBg}
                      transition={{
                        type: 'spring',
                        stiffness: 440,
                        damping: 36,
                      }}
                    />
                  )}
                  <span className={styles.stepNum} aria-hidden="true">
                    {isCompleted ? (
                      <Check size={14} strokeWidth={2.5} />
                    ) : (
                      String(step.stepNumber).padStart(2, '0')
                    )}
                  </span>
                  <span className={styles.stepMeta}>
                    <span className={styles.stepItemTitle}>{step.title}</span>
                    <span className={styles.stepItemDir}>{step.direction}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <AnimatePresence mode="wait">
          <motion.article
            key={activeStep.stepNumber}
            className={styles.detailCard}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            aria-live="polite"
          >
            <div className={styles.detailHeader}>
              <span className={styles.detailStepTag}>
                Этап {activeStep.stepNumber} из {total}
              </span>
              <h3 className={styles.detailTitle}>{activeStep.title}</h3>
            </div>

            {/* Визуализация направления передачи */}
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

            {/* Содержимое пакета / команды */}
            {activeStep.packetOrMessage && (
              <div className={styles.packetBox}>
                <span className={styles.packetLabel}>
                  <Terminal size={13} aria-hidden="true" />
                  Сообщение / Заголовок пакета
                </span>
                <code className={styles.packetCode}>
                  {activeStep.packetOrMessage}
                </code>
              </div>
            )}

            {/* Техническая суть и «Почему так» с подсветкой терминов */}
            <div className={styles.detailBody}>
              <div className={styles.detailBlock}>
                <h4 className={styles.blockHeading}>Техническая суть</h4>
                <p className={styles.blockText}>
                  <GlossaryText text={activeStep.technicalDetail} />
                </p>
              </div>

              <div className={styles.whyBox}>
                <span className={styles.whyHeader}>
                  <Lightbulb size={15} aria-hidden="true" />
                  Почему это работает именно так
                </span>
                <p className={styles.whyText}>
                  <GlossaryText text={activeStep.whyItWorksThisWay} />
                </p>
              </div>
            </div>

            <div className={styles.detailFooter}>
              <Button
                variant="secondary"
                size="sm"
                disabled={activeIndex === 0}
                leftIcon={<ChevronLeft size={15} />}
                onClick={() => goTo(activeIndex - 1)}
              >
                Назад
              </Button>
              <span className={styles.keyboardHint}>
                Клавиши <kbd>←</kbd> <kbd>→</kbd> для переключения
              </span>
              <Button
                variant={activeIndex < total - 1 ? 'primary' : 'secondary'}
                size="sm"
                disabled={activeIndex >= total - 1}
                rightIcon={<ChevronRight size={15} />}
                onClick={() => goTo(activeIndex + 1)}
              >
                Далее
              </Button>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}
