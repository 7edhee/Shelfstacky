import React, { useState, useEffect, ReactNode, Children, isValidElement } from 'react';
import { Check, ChevronRight, ChevronLeft } from 'lucide-react';

export interface StepProps {
  title?: string;
  children?: ReactNode;
  className?: string;
}

export const Step: React.FC<StepProps> = ({ children, className = '' }) => {
  return <div className={`w-full ${className}`}>{children}</div>;
};

export interface StepperProps {
  initialStep?: number;
  onStepChange?: (step: number) => void;
  onFinalStepCompleted?: () => void;
  backButtonText?: string;
  nextButtonText?: string;
  completeButtonText?: string;
  indicator?: 'numbers' | 'dots' | 'bars' | string;
  orientation?: 'horizontal' | 'vertical';
  transition?: 'slide' | 'fade';
  width?: number | string;
  radius?: number;
  frame?: boolean;
  linear?: boolean;
  disableStepIndicators?: boolean;
  showFooter?: boolean;
  children: ReactNode;
  className?: string;
}

export default function Stepper({
  initialStep = 1,
  onStepChange,
  onFinalStepCompleted,
  backButtonText = 'Back',
  nextButtonText = 'Continue',
  completeButtonText = 'Complete',
  indicator = 'numbers',
  orientation = 'horizontal',
  transition = 'slide',
  width = 440,
  radius = 24,
  frame = true,
  linear = false,
  disableStepIndicators = false,
  showFooter = true,
  children,
  className = ''
}: StepperProps) {
  // Extract child Step elements
  const steps = Children.toArray(children).filter(isValidElement) as React.ReactElement<StepProps>[];
  const totalSteps = steps.length;

  const [currentStep, setCurrentStep] = useState<number>(() => {
    const clamped = Math.max(1, Math.min(initialStep, totalSteps || 1));
    return clamped;
  });

  const [animDirection, setAnimDirection] = useState<'forward' | 'backward'>('forward');

  useEffect(() => {
    if (onStepChange) {
      onStepChange(currentStep);
    }
  }, [currentStep, onStepChange]);

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setAnimDirection('forward');
      setCurrentStep(prev => prev + 1);
    } else {
      if (onFinalStepCompleted) {
        onFinalStepCompleted();
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setAnimDirection('backward');
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleStepClick = (index: number) => {
    const targetStep = index + 1;
    if (disableStepIndicators) return;
    if (linear && targetStep > currentStep) return;

    setAnimDirection(targetStep >= currentStep ? 'forward' : 'backward');
    setCurrentStep(targetStep);
  };

  const activeStepElement = steps[currentStep - 1];

  const containerStyle: React.CSSProperties = {
    maxWidth: typeof width === 'number' ? `${width}px` : width,
    width: '100%',
    borderRadius: radius ? `${radius}px` : undefined
  };

  return (
    <div
      style={containerStyle}
      className={`mx-auto flex flex-col overflow-hidden transition-all duration-200 text-zinc-100 ${
        frame ? 'bg-zinc-900 border border-zinc-800 shadow-2xl p-6 sm:p-7' : 'p-2'
      } ${className}`}
    >
      {/* Step Indicators Header */}
      {!disableStepIndicators && totalSteps > 0 && (
        <div className={`mb-6 ${orientation === 'vertical' ? 'flex flex-col gap-3' : 'flex items-center justify-between gap-2'}`}>
          {steps.map((step, idx) => {
            const stepNum = idx + 1;
            const isCompleted = stepNum < currentStep;
            const isCurrent = stepNum === currentStep;
            const isClickable = !disableStepIndicators && (!linear || stepNum <= currentStep);

            return (
              <React.Fragment key={idx}>
                {/* Step Item */}
                <button
                  type="button"
                  onClick={() => isClickable && handleStepClick(idx)}
                  disabled={!isClickable}
                  className={`flex items-center gap-2 text-left transition focus:outline-none ${
                    isClickable ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  {/* Indicator Icon */}
                  {indicator === 'dots' ? (
                    <div
                      className={`w-2.5 h-2.5 rounded-full transition-all ${
                        isCurrent
                          ? 'bg-emerald-500 scale-125'
                          : isCompleted
                          ? 'bg-emerald-600/70'
                          : 'bg-zinc-750'
                      }`}
                    />
                  ) : indicator === 'bars' ? (
                    <div
                      className={`h-1.5 w-8 rounded-full transition-all ${
                        isCurrent
                          ? 'bg-emerald-500'
                          : isCompleted
                          ? 'bg-emerald-600'
                          : 'bg-zinc-800'
                      }`}
                    />
                  ) : (
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all ${
                        isCurrent
                          ? 'bg-emerald-500 text-zinc-950 ring-2 ring-emerald-500/30'
                          : isCompleted
                          ? 'bg-zinc-800 text-emerald-400 border border-emerald-500/40'
                          : 'bg-zinc-950 text-zinc-500 border border-zinc-800'
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : stepNum}
                    </div>
                  )}

                  {/* Title Label */}
                  {step.props.title && orientation !== 'vertical' && (
                    <span
                      className={`text-xs font-mono font-medium hidden sm:inline transition ${
                        isCurrent ? 'text-zinc-100 font-bold' : isCompleted ? 'text-zinc-400' : 'text-zinc-600'
                      }`}
                    >
                      {step.props.title}
                    </span>
                  )}
                </button>

                {/* Connecting Line between steps */}
                {idx < totalSteps - 1 && orientation === 'horizontal' && (
                  <div
                    className={`flex-1 h-0.5 mx-1 transition-colors ${
                      stepNum < currentStep ? 'bg-emerald-500/60' : 'bg-zinc-800'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Step Body Content */}
      <div className="flex-1 min-h-[160px] flex flex-col justify-center">
        <div
          key={currentStep}
          className={`w-full transition-all duration-200 ${
            transition === 'slide'
              ? animDirection === 'forward'
                ? 'animate-in fade-in slide-in-from-right-4'
                : 'animate-in fade-in slide-in-from-left-4'
              : 'animate-in fade-in'
          }`}
        >
          {activeStepElement}
        </div>
      </div>

      {/* Footer Navigation Buttons */}
      {showFooter && (
        <div className="flex items-center justify-between pt-6 mt-6 border-t border-zinc-800/80">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 1}
            className={`flex items-center gap-1 px-4 py-2 rounded-lg font-mono text-xs font-medium transition ${
              currentStep === 1
                ? 'opacity-0 pointer-events-none'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{backButtonText}</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-1 px-5 py-2 rounded-lg font-mono text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-zinc-950 transition shadow-md shadow-emerald-950/40 active:scale-95"
          >
            <span>{currentStep === totalSteps ? completeButtonText : nextButtonText}</span>
            {currentStep < totalSteps && <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      )}
    </div>
  );
}
