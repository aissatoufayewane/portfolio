"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { getIcon, ICON_LABELS, ICONS, type IconName } from "@/lib/icons";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Briques réutilisables pour les listes de l'Admin
// ---------------------------------------------------------------------------

// Bouton « Supprimer » avec confirmation obligatoire (règle du brief : toute suppression demande confirmation)
export function ConfirmDeleteButton({
  itemLabel,
  onConfirm,
  disabled,
  title,
  description,
}: {
  itemLabel: string;
  onConfirm: () => void;
  disabled?: boolean;
  /** Titre personnalisé (ex. : « Supprimer « Design » et ses 4 compétences ? ») */
  title?: string;
  /** Texte d'explication personnalisé */
  description?: string;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            disabled={disabled}
            aria-label={`Supprimer « ${itemLabel} »`}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 aria-hidden="true" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title ?? `Supprimer « ${itemLabel} » ?`}</AlertDialogTitle>
          <AlertDialogDescription>
            {description ?? "Cette action est définitive : l'élément disparaîtra aussi du site."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            <Trash2 data-icon="inline-start" aria-hidden="true" />
            Supprimer
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// Boutons ↑ ↓ pour réordonner (utilisables à la souris, au clavier et au toucher)
export function ReorderButtons({
  itemLabel,
  isFirst,
  isLast,
  onMove,
  disabled,
  orientation = "vertical",
}: {
  itemLabel: string;
  isFirst: boolean;
  isLast: boolean;
  onMove: (direction: "up" | "down") => void;
  disabled?: boolean;
  /** « horizontal » : flèches ← → (pour une grille d'images) */
  orientation?: "vertical" | "horizontal";
}) {
  const horizontal = orientation === "horizontal";
  const Before = horizontal ? ArrowLeft : ArrowUp;
  const After = horizontal ? ArrowRight : ArrowDown;
  return (
    <div className="flex">
      <Button
        variant="ghost"
        size="icon"
        disabled={disabled || isFirst}
        onClick={() => onMove("up")}
        aria-label={horizontal ? `Déplacer « ${itemLabel} » vers la gauche` : `Monter « ${itemLabel} »`}
      >
        <Before aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        disabled={disabled || isLast}
        onClick={() => onMove("down")}
        aria-label={horizontal ? `Déplacer « ${itemLabel} » vers la droite` : `Descendre « ${itemLabel} »`}
      >
        <After aria-hidden="true" />
      </Button>
    </div>
  );
}

// Choix d'une icône dans la liste fermée de lib/icons.ts (boutons radio accessibles)
export function IconPicker({
  name,
  value,
  onChange,
  error,
}: {
  name: string;
  value: string;
  onChange: (icon: IconName) => void;
  error?: string;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">Icône</legend>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(ICONS) as IconName[]).map((iconName) => {
          const Icon = getIcon(iconName);
          const checked = value === iconName;
          return (
            <label
              key={iconName}
              title={ICON_LABELS[iconName]}
              className={cn(
                "flex size-11 cursor-pointer items-center justify-center rounded-lg border transition-colors duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                checked ? "border-highlight bg-secondary text-highlight" : "text-muted-foreground hover:bg-secondary/60",
              )}
            >
              <input
                type="radio"
                name={name}
                value={iconName}
                checked={checked}
                onChange={() => onChange(iconName)}
                className="sr-only"
              />
              <Icon className="size-5" aria-hidden="true" />
              <span className="sr-only">{ICON_LABELS[iconName]}</span>
            </label>
          );
        })}
      </div>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </fieldset>
  );
}
