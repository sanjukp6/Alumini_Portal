import { cn } from "@/lib/utils";

interface StepIndicatorProps {
  step: number;
  totalSteps: number;
  labels: string[];
}

export function StepIndicator({ step, totalSteps, labels }: StepIndicatorProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((n) => (
          <div key={n} className="flex flex-1 items-center gap-2">
            <div
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium",
                n < step && "bg-primary text-primary-foreground",
                n === step && "bg-accent text-accent-foreground ring-2 ring-primary",
                n > step && "bg-muted text-muted-foreground",
              )}
            >
              {n}
            </div>
            {n < totalSteps && (
              <div className={cn("h-px flex-1", n < step ? "bg-primary" : "bg-muted")} />
            )}
          </div>
        ))}
      </div>
      <p className="text-sm font-medium text-muted-foreground">
        Step {step} of {totalSteps}: {labels[step - 1]}
      </p>
    </div>
  );
}
