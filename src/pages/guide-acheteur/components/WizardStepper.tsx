interface Step {
  id: number;
  titre: string;
  duree: string;
  icon: string;
  couleur: string;
}

interface Props {
  steps: Step[];
  activeStep: number;
  completedSteps: Set<number>;
  onSelect: (id: number) => void;
}

export default function WizardStepper({ steps, activeStep, completedSteps, onSelect }: Props) {
  return (
    <div className="relative">
      {/* Connector line */}
      <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 hidden md:block" style={{ zIndex: 0 }} />
      <div
        className="absolute top-5 left-0 h-0.5 bg-[#C9A227] hidden md:block transition-all duration-700"
        style={{
          zIndex: 1,
          width: `${((activeStep - 1) / (steps.length - 1)) * 100}%`,
        }}
      />

      <div className="relative flex items-start justify-between gap-2 overflow-x-auto pb-2" style={{ zIndex: 2 }}>
        {steps.map((step) => {
          const isActive = step.id === activeStep;
          const isDone = completedSteps.has(step.id);
          const isPast = step.id < activeStep;

          return (
            <button
              key={step.id}
              onClick={() => onSelect(step.id)}
              className="flex flex-col items-center gap-2 flex-1 min-w-[72px] cursor-pointer group"
            >
              {/* Circle */}
              <div
                className={`w-10 h-10 flex items-center justify-center rounded-full border-2 transition-all duration-300 shrink-0 ${
                  isActive
                    ? `${step.couleur} border-transparent text-white scale-110`
                    : isDone || isPast
                    ? "bg-emerald-500 border-emerald-500 text-white"
                    : "bg-white border-gray-200 text-gray-400 group-hover:border-[#C9A227] group-hover:text-[#C9A227]"
                }`}
              >
                {isDone || isPast ? (
                  <i className="ri-check-line text-sm font-bold" />
                ) : (
                  <i className={`${step.icon} text-sm`} />
                )}
              </div>

              {/* Label */}
              <div className="text-center">
                <p className={`text-[10px] font-bold leading-tight transition-colors ${isActive ? "text-[#0A2342]" : "text-gray-400 group-hover:text-gray-600"}`}>
                  {step.titre}
                </p>
                <p className={`text-[9px] mt-0.5 transition-colors ${isActive ? "text-[#C9A227]" : "text-gray-300"}`}>
                  {step.duree}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
