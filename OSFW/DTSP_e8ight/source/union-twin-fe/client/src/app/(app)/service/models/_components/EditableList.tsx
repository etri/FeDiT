import type { Dispatch, SetStateAction } from 'react';
import type React from 'react';
import { useId, useState } from 'react';

import { Badge } from '@e8ight/ui/components/ui/badge';
import { Button } from '@e8ight/ui/components/ui/button';
import { Field, FieldError, FieldLabel } from '@e8ight/ui/components/ui/field';
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from '@e8ight/ui/components/ui/input-group';
import { Plus, X } from 'lucide-react';

interface EditableListProps {
  label: string;
  setState: Dispatch<SetStateAction<string[] | undefined>>;
  propValue?: string[] | undefined;
  isUnable?: boolean;
}

function EditableList({
  label,
  setState,
  propValue,
  isUnable,
}: EditableListProps) {
  const id = useId();
  const [inputState, setInputState] = useState('');
  const [isDuplicate, setIsDuplicate] = useState(false);
  const listBoxItems = propValue ?? [];

  const addItem = () => {
    const trimmed = inputState.trim();
    if (trimmed === '') {
      return;
    }
    if (listBoxItems.includes(trimmed)) {
      setIsDuplicate(true);
      return;
    }
    setState([...listBoxItems, trimmed]);
    setInputState('');
  };

  return (
    <Field>
      <FieldLabel htmlFor={`input-${id}`}>{label}</FieldLabel>
      {!isUnable && (
        <InputGroup>
          <InputGroupInput
            id={`input-${id}`}
            value={inputState}
            aria-invalid={isDuplicate}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setInputState(e.target.value);
              setIsDuplicate(false);
            }}
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
              if (e.key !== 'Enter' || e.nativeEvent.isComposing) {
                return;
              }
              e.preventDefault();
              addItem();
            }}
            placeholder="Type and press Enter to add"
          />
          <InputGroupButton variant="outline" size="icon-sm" onClick={addItem}>
            <Plus className="size-4" />
          </InputGroupButton>
        </InputGroup>
      )}
      {!isUnable && isDuplicate && <FieldError>Duplicate value.</FieldError>}
      {listBoxItems.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {listBoxItems.map((item) => (
            <Badge
              key={item}
              variant="secondary"
              className="max-w-full gap-1 whitespace-normal"
            >
              <span className="min-w-0 text-left wrap-anywhere">{item}</span>
              {!isUnable && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="rounded-sm"
                  onClick={() =>
                    setState(listBoxItems.filter((el) => el !== item))
                  }
                >
                  <X className="size-3" />
                  <span className="sr-only">Remove {item}</span>
                </Button>
              )}
            </Badge>
          ))}
        </div>
      )}
    </Field>
  );
}

export default EditableList;
