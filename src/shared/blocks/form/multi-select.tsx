'use client';

import { ChevronDown } from 'lucide-react';
import { ControllerRenderProps } from 'react-hook-form';

import { Button } from '@/shared/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { FormField } from '@/shared/types/blocks/form';
import { cn } from '@/shared/lib/utils';

export function MultiSelect({
  field,
  formField,
}: {
  field: FormField;
  formField: ControllerRenderProps<Record<string, unknown>, string>;
  data?: any;
}) {
  let value = (formField.value as string[]) || [];
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      value = Array.isArray(parsed) ? parsed : [];
    } catch {
      value = [];
    }
  }

  const options = field.options || [];
  const selectedTitles = options
    .filter((o) => value.includes(o.value))
    .map((o) => o.title)
    .join(' · ');

  const label = selectedTitles || field.placeholder || '';

  const setValue = (next: string[]) => {
    formField.onChange(next);
  };

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn(
            'h-auto min-h-10 w-full justify-between py-2 font-normal',
            'bg-background rounded-md',
            !selectedTitles && 'text-muted-foreground'
          )}
        >
          <span className="line-clamp-2 truncate text-left">{label}</span>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="bg-popover max-h-64 w-[var(--radix-dropdown-menu-trigger-width)] min-w-[12rem] overflow-y-auto"
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        {options.map((option) => (
          <DropdownMenuCheckboxItem
            key={option.value}
            checked={value.includes(option.value)}
            onCheckedChange={(checked) => {
              if (checked) {
                setValue([...value, option.value]);
              } else {
                setValue(value.filter((v) => v !== option.value));
              }
            }}
            onSelect={(e) => e.preventDefault()}
          >
            {option.title}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
