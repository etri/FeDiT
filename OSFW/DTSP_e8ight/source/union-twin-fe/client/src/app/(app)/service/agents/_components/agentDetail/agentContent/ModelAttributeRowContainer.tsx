import { type FormEvent, useEffect, useState } from 'react';

import { Button } from '@e8ight/ui/components/ui/button';
import { openConfirmDialog } from '@e8ight/ui/components/ui/confirm-dialog';
import { FieldError } from '@e8ight/ui/components/ui/field';
import { Input } from '@e8ight/ui/components/ui/input';
import { Label } from '@e8ight/ui/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@e8ight/ui/components/ui/select';
import { toast } from '@e8ight/ui/components/ui/sonner';
import { TableCell, TableRow } from '@e8ight/ui/components/ui/table';
import { ErrorBoundary, Suspense } from '@suspensive/react';
import { useSuspenseQuery } from '@tanstack/react-query';

import {
  agentQueries,
  useDeleteAgentModelAttributeSourceMutation,
  usePostAgentModelAttributeSourceMutation,
} from '@/apis/agent';
import { modelQueries } from '@/apis/model';
import { useAgentStore } from '@/app/(app)/service/agents/_stores/useAgentStore';
import { QueryErrorFallback } from '@/components/common/QueryErrorFallback';
import { DelayedSpinner } from '@/components/ui/DelayedSpinner';
import { PendingButton } from '@/components/ui/PendingButton';

import type { AgentModelAttributeSource } from '@/apis/agent';

interface ModelAttributeRowsProps {
  modelType: string;
}

interface ModelAttributeRowContainerProps {
  modelType: string;
}

function ModelAttributeRows({ modelType }: ModelAttributeRowsProps) {
  const agentData = useAgentStore((state) => state.agent);

  const [addSourceMode, setAddSourceMode] = useState<boolean>(false);

  const [targetAttribute, setTargetAttribute] = useState<string>('');

  const [targetSource, setTargetSource] = useState<string>('');

  const [sourceError, setSourceError] = useState('');

  const { data: modelDetail } = useSuspenseQuery({
    ...modelQueries.detail(modelType),
  });
  const attributesByModelType = Object.keys(modelDetail.attributeNames);

  const { data: modelAttributeSources } = useSuspenseQuery({
    ...agentQueries.attributeSources(agentData.id, { modelType }),
  });
  const postAgentModelAttributeSourceMutation =
    usePostAgentModelAttributeSourceMutation();
  const deleteAgentModelAttributeSourceMutation =
    useDeleteAgentModelAttributeSourceMutation();

  useEffect(() => {
    const attributes = Object.keys(modelDetail.attributeNames);

    if (attributes.length === 0) {
      return;
    }

    setTargetAttribute(attributes[0]);
  }, [modelDetail]);

  const validation = () => {
    if (
      modelAttributeSources
        .map((source) => source.attributeName)
        .includes(targetAttribute)
    ) {
      setSourceError(`Already registered attribute source: ${targetAttribute}`);
      return false;
    }

    if (targetSource === '') {
      setSourceError('Source name is empty');
      return false;
    }

    setSourceError('');
    return true;
  };

  const handleAddAttributeSource = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (validation() === false) {
      return;
    }

    postAgentModelAttributeSourceMutation.mutate(
      {
        agentId: agentData.id,
        payload: {
          modelType,
          attributeName: targetAttribute,
          sourceName: targetSource,
        },
      },
      {
        onSuccess: () => {
          toast.success('Attribute source added successfully.');
          setTargetSource('');
        },
      },
    );
  };

  const handleDeleteAttributeSource = async (targetSourceId: number) => {
    const confirmed = await openConfirmDialog({
      title: 'Delete attribute source',
      message: 'Are you sure to delete this attribute source?',
      confirmText: 'Delete',
    });
    if (!confirmed) {
      return;
    }
    deleteAgentModelAttributeSourceMutation.mutate(
      { agentId: agentData.id, attributeSourceId: targetSourceId },
      { onSuccess: () => toast.success('Attribute source deleted.') },
    );
  };

  return (
    <>
      {modelAttributeSources.map(
        (attributeSource: AgentModelAttributeSource) => {
          return (
            <TableRow key={attributeSource.id}>
              <TableCell className="wrap-anywhere whitespace-normal">
                ㄴ {attributeSource.attributeName}
              </TableCell>
              <TableCell className="whitespace-normal">
                <div className="flex items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <span>source:</span>
                    <strong className="wrap-anywhere">
                      {attributeSource.sourceName}
                    </strong>
                  </div>
                  <PendingButton
                    variant="destructive"
                    size="sm"
                    type="button"
                    pending={
                      deleteAgentModelAttributeSourceMutation.isPending &&
                      deleteAgentModelAttributeSourceMutation.variables
                        .attributeSourceId === attributeSource.id
                    }
                    onClick={() =>
                      handleDeleteAttributeSource(attributeSource.id)
                    }
                  >
                    delete
                  </PendingButton>
                </div>
              </TableCell>
            </TableRow>
          );
        },
      )}
      <TableRow>
        <TableCell>
          {addSourceMode === false ? (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                type="button"
                disabled={attributesByModelType.length === 0}
                onClick={() => setAddSourceMode(true)}
              >
                Add Source
              </Button>
              {attributesByModelType.length === 0 && (
                <span className="text-muted-foreground text-xs">
                  No attributes in this data model
                </span>
              )}
            </div>
          ) : (
            <Select
              value={targetAttribute}
              onValueChange={(value) => {
                setTargetAttribute(value);
                setSourceError('');
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {attributesByModelType.map((attr) => (
                  <SelectItem key={attr} value={attr}>
                    {attr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </TableCell>
        <TableCell>
          {addSourceMode && (
            <form
              className="flex items-center justify-between gap-2.5"
              onSubmit={handleAddAttributeSource}
            >
              <Label htmlFor="source">source: </Label>
              <Input
                id="source"
                type="text"
                className="flex-1"
                value={targetSource}
                onChange={(event) => {
                  setTargetSource(event.target.value);
                  setSourceError('');
                }}
                placeholder="input source name..."
                aria-invalid={!!sourceError}
              />

              <PendingButton
                type="submit"
                size="sm"
                pending={postAgentModelAttributeSourceMutation.isPending}
              >
                add
              </PendingButton>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setAddSourceMode(false);
                  setSourceError('');
                }}
              >
                cancel
              </Button>
            </form>
          )}
          {addSourceMode && sourceError && (
            <FieldError className="mt-1">{sourceError}</FieldError>
          )}
        </TableCell>
      </TableRow>
    </>
  );
}

function ModelAttributeRowContainer({
  modelType,
}: ModelAttributeRowContainerProps) {
  return (
    <ErrorBoundary
      fallback={
        <TableRow>
          <TableCell colSpan={2}>
            <QueryErrorFallback />
          </TableCell>
        </TableRow>
      }
    >
      <Suspense
        fallback={
          <TableRow>
            <TableCell colSpan={2}>
              <div className="flex items-center justify-center py-4">
                <DelayedSpinner className="text-muted-foreground size-6" />
              </div>
            </TableCell>
          </TableRow>
        }
      >
        <ModelAttributeRows modelType={modelType} />
      </Suspense>
    </ErrorBoundary>
  );
}

export default ModelAttributeRowContainer;
