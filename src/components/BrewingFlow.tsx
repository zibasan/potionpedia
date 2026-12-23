import { ArrowRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import type { BrewingStep } from "../data/queries";
import { ItemIcon } from "./ItemIcon";

interface BrewingFlowProps {
  steps: BrewingStep[];
}

export function BrewingFlow({ steps }: BrewingFlowProps) {
  if (steps.length === 0) {
    return (
      <p className="text-[14px] text-text-secondary">
        醸造工程はありません（起点となるアイテム、または醸造不可）。
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {steps.map((step, index) => (
        <div key={`${step.recipe.id}-${index}`} className="flex flex-wrap items-center gap-2">
          {index === 0 && (
            <Link
              to={`/potions/${step.input.id}`}
              className="flex items-center gap-2 rounded-[6px] border border-outline-variant bg-surface-low px-2.5 py-1.5 transition-colors duration-120 hover:border-accent-primary/60"
            >
              <ItemIcon
                src={step.input.iconPath}
                alt={step.input.nameJa}
                kind="potion"
                color={step.input.color}
                size="sm"
              />
              <span className="text-[13px] font-medium text-text-primary">{step.input.nameJa}</span>
            </Link>
          )}

          <Plus className="h-3.5 w-3.5 text-outline" />

          <Link
            to={`/ingredients/${step.ingredient.id}`}
            className="flex items-center gap-2 rounded-[6px] border border-accent-secondary/40 bg-accent-secondary/5 px-2.5 py-1.5 transition-colors duration-120 hover:border-accent-secondary"
          >
            <ItemIcon
              src={step.ingredient.iconPath}
              alt={step.ingredient.nameJa}
              kind="ingredient"
              size="sm"
            />
            <span className="text-[13px] font-bold text-accent-secondary">
              {step.ingredient.nameJa}
            </span>
          </Link>

          <ArrowRight className="h-3.5 w-3.5 text-outline" />

          <Link
            to={`/potions/${step.output.id}`}
            className={`flex items-center gap-2 rounded-[6px] border px-2.5 py-1.5 transition-colors duration-120 ${
              index === steps.length - 1
                ? "border-accent-primary/60 bg-accent-primary/10"
                : "border-outline-variant bg-surface-low hover:border-accent-primary/60"
            }`}
          >
            <ItemIcon
              src={step.output.iconPath}
              alt={step.output.nameJa}
              kind="potion"
              color={step.output.color}
              size="sm"
            />
            <span className="text-[13px] font-bold text-text-primary">{step.output.nameJa}</span>
          </Link>
        </div>
      ))}
    </div>
  );
}
