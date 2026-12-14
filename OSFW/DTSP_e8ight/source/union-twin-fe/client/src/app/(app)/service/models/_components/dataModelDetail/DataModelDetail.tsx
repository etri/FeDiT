'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';

import { Alert, AlertDescription } from '@e8ight/ui/components/ui/alert';
import { Badge } from '@e8ight/ui/components/ui/badge';
import { Button } from '@e8ight/ui/components/ui/button';
import { openConfirmDialog } from '@e8ight/ui/components/ui/confirm-dialog';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@e8ight/ui/components/ui/resizable';
import { toast } from '@e8ight/ui/components/ui/sonner';
import { useIsMobile } from '@e8ight/ui/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';

import { useReenrollContextModelMutation } from '@/apis/context';
import { dtmetaKeys } from '@/apis/dtmeta';
import {
  modelQueries,
  usePostModelVersionUpMutation,
  usePutModelReadyMutation,
  useDeleteModelMutation,
} from '@/apis/model';
import { getModel } from '@/apis/model/modelApi';
import DataModelAttribute from '@/app/(app)/service/models/_components/dataModelDetail/DataModelAttribute';
import DataModelInfo from '@/app/(app)/service/models/_components/dataModelDetail/DataModelInfo';
import DataModelTitle from '@/app/(app)/service/models/_components/dataModelDetail/DataModelTitle';
import DataModelVersionSelect from '@/app/(app)/service/models/_components/dataModelDetail/DataModelVersionSelect';
import { openFederatedTwinObjectDialog } from '@/app/(app)/service/models/_components/dataModelDetail/FederatedTwinObjectDialog';
import DataModelTree from '@/app/(app)/service/models/_components/dataModelTree/DataModelTree';
import { useModel } from '@/app/(app)/service/models/_hooks/useModel';
import {
  dataModelSchema,
  type DataModelFormValues,
} from '@/app/(app)/service/models/_schemas/dataModel.schema';
import { useDataModelStore } from '@/app/(app)/service/models/_stores/useDataModelStore';
import { attributesToArray } from '@/app/(app)/service/models/_utils/dataModelUtils';
import {
  syncFederatedTwinSchema,
  syncLinkedFederatedTwinSchemas,
} from '@/app/(app)/service/models/_utils/syncFederatedTwinSchema';
import { useRuntimeConfig } from '@/components/providers/RuntimeConfigProvider';
import { PendingButton } from '@/components/ui/PendingButton';

import type { DataModelAttributeFormatted } from '@/types/dataModel';

const getErrorDetail = (err: unknown) =>
  (err as { response?: { data?: { detail?: string } } }).response?.data?.detail;

const compareVersionDesc = (a: string, b: string) => {
  const [aMajor = 0, aMinor = 0] = a.split('.').map(Number);
  const [bMajor = 0, bMinor = 0] = b.split('.').map(Number);
  return bMajor - aMajor || bMinor - aMinor;
};

function DataModelDetail() {
  const modelId = useParams<{ modelId?: string[] }>().modelId?.[0];
  const version = useSearchParams().get('version') ?? undefined;

  if (!modelId) {
    return null;
  }

  return (
    <DataModelDetailContent
      key={`${modelId}@${version ?? 'latest'}`}
      modelId={modelId}
      version={version}
    />
  );
}

function DataModelDetailContent({
  modelId,
  version,
}: {
  modelId: string;
  version: string | undefined;
}) {
  const { data } = useSuspenseQuery(modelQueries.detail(modelId, version));
  const { data: versions = [] } = useQuery({
    ...modelQueries.versions(modelId),
    select: (items) =>
      [...items].sort((a, b) => compareVersionDesc(a.version, b.version)),
  });
  const latestVersion = versions[0]?.version;
  const isReadOnly = version !== undefined && version !== latestVersion;
  const previousVersion = isReadOnly ? undefined : versions[1]?.version;
  const { data: previousVersionModel } = useQuery({
    ...modelQueries.detail(modelId, previousVersion),
    enabled: previousVersion !== undefined,
  });
  const previousModel = previousVersion ? previousVersionModel : undefined;
  const isPreviousModelPending =
    previousVersion !== undefined && previousModel === undefined;

  const modelSelected = useDataModelStore((s) => s.modelSelected);
  const setModelSelected = useDataModelStore((s) => s.setModelSelected);
  const editMode = useDataModelStore((s) => s.editMode);
  const setEditMode = useDataModelStore((s) => s.setEditMode);
  const setModelAttribute = useDataModelStore((s) => s.setModelAttribute);
  const setFrozenAttributeIds = useDataModelStore(
    (s) => s.setFrozenAttributeIds,
  );
  const modelAttribute = useDataModelStore((s) => s.modelAttribute);
  const putModelReadyMutation = usePutModelReadyMutation();
  const versionUpMutation = usePostModelVersionUpMutation();
  const deleteModelMutation = useDeleteModelMutation();
  const reenrollContextModelMutation = useReenrollContextModelMutation();
  const queryClient = useQueryClient();
  const { brokerUrl } = useRuntimeConfig();
  const router = useRouter();
  const isMobile = useIsMobile();

  const backupAttributesRef = useRef<DataModelAttributeFormatted[]>([]);
  const backupFormRef = useRef<DataModelFormValues | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isReadying, setIsReadying] = useState(false);

  useEffect(() => {
    setModelSelected([]);
    setEditMode(false);
  }, [modelId, setModelSelected, setEditMode]);

  useEffect(() => {
    setModelAttribute(attributesToArray(data.attributeNames, data.attributes));
  }, [data, setModelAttribute]);

  useEffect(() => {
    setFrozenAttributeIds(Object.keys(previousModel?.attributes ?? {}));
  }, [previousModel, setFrozenAttributeIds]);

  const { update, isUpdating } = useModel();

  const methods = useForm<DataModelFormValues>({
    resolver: zodResolver(dataModelSchema),
    defaultValues: {
      id: data.id,
      type: data.type,
      title: data.title,
      description: data.description,
      reference: data.reference || [],
    },
  });

  const handleVersionChange = (nextVersion: string) => {
    const basePath = `/service/models/${encodeURIComponent(modelId)}`;
    router.replace(
      nextVersion === latestVersion
        ? basePath
        : `${basePath}?version=${encodeURIComponent(nextVersion)}`,
    );
  };

  const handleEdit = () => {
    backupAttributesRef.current = structuredClone(modelAttribute);
    backupFormRef.current = structuredClone(methods.getValues());
    setEditMode(true);
  };

  const handleCancel = () => {
    setModelAttribute(backupAttributesRef.current);
    if (backupFormRef.current) {
      methods.reset(backupFormRef.current);
    }
    setEditMode(false);
    setErrorMessage('');
  };

  const onSubmit = async (values: DataModelFormValues) => {
    setErrorMessage('');
    const currentIds = new Set(modelAttribute.map((attribute) => attribute.id));
    const missingIds = Object.keys(previousModel?.attributes ?? {}).filter(
      (attributeId) => !currentIds.has(attributeId),
    );
    if (missingIds.length > 0) {
      setErrorMessage(
        `버전업한 모델은 기존 속성을 삭제할 수 없습니다: ${missingIds.join(', ')}`,
      );
      return;
    }
    const result = await update(values, data.required);
    if (!result.ok) {
      setErrorMessage(result.message);
      return;
    }
    setEditMode(false);
    try {
      const count = await syncLinkedFederatedTwinSchemas(
        await getModel({ dataModelId: modelId }),
      );
      if (count > 0) {
        queryClient.invalidateQueries({ queryKey: dtmetaKeys.all });
        toast.success(
          `Updated schemaInformation of ${count} linked federated object(s).`,
        );
      }
    } catch {
      toast.error(
        'Model is saved, but updating linked federated twin metadata failed.',
      );
    }
  };

  const handleDelete = async () => {
    const confirmed = await openConfirmDialog({
      title: 'Delete Data Model',
      message: data.isReady
        ? '준비 완료된 데이터 모델입니다. 이미 수집된 데이터가 있을 수 있습니다. 삭제하시겠습니까?'
        : '이전 버전이 있다면 그 버전으로 되돌아갑니다. 이 데이터 모델을 삭제하시겠습니까?',
      confirmText: 'Delete',
    });
    if (!confirmed) {
      return;
    }
    setErrorMessage('');
    try {
      const res = await deleteModelMutation.mutateAsync(modelId);
      toast.success(String(res));
      router.push('/service/models');
    } catch (err: unknown) {
      setErrorMessage(
        getErrorDetail(err) ??
          'Failed to delete the data model. Please try again.',
      );
    }
  };

  const handleVersionUp = async () => {
    const confirmed = await openConfirmDialog({
      title: 'Version up Data Model',
      message:
        '현재 버전을 스냅샷으로 보관하고 버전을 올립니다. 버전을 올리면 이 데이터 모델을 다시 수정할 수 있습니다. 계속하시겠습니까?',
      confirmText: 'Version up',
    });
    if (!confirmed) {
      return;
    }
    setErrorMessage('');
    try {
      await versionUpMutation.mutateAsync({
        id: data.id,
        type: data.type,
        title: data.title,
        description: data.description,
        reference: data.reference,
        attributeNames: data.attributeNames,
        attributes: data.attributes,
        required: data.required,
        isDynamic: data.isDynamic,
        isReady: false,
      });
      toast.success('Version up complete. You can edit this data model now.');
    } catch (err: unknown) {
      setErrorMessage(
        getErrorDetail(err) ??
          (err instanceof Error
            ? err.message
            : 'Failed to version up the data model. Please try again.'),
      );
    }
  };

  const handleChangeReady = async () => {
    const choice = await openFederatedTwinObjectDialog({
      modelType: data.type,
      modelTitle: data.title,
      brokerUrl,
    });
    if (!choice) {
      return;
    }
    setErrorMessage('');
    setIsReadying(true);
    try {
      if (choice !== 'none') {
        const count = await syncFederatedTwinSchema(data, choice, brokerUrl);
        queryClient.invalidateQueries({ queryKey: dtmetaKeys.all });
        toast.success(
          `Published ${count} properties to schemaInformation of ${choice.dtoid}.`,
        );
      }
      const res = await putModelReadyMutation.mutateAsync(data.type);
      toast.success(String(res));

      reenrollContextModelMutation.mutate(data.type, {
        onSuccess: (contextUrls) => {
          if (contextUrls.length > 0) {
            toast.success(
              `Re-enrolled this model in ${contextUrls.length} context(s).`,
            );
          }
        },
      });
    } catch (err: unknown) {
      setErrorMessage(
        getErrorDetail(err) ??
          (err instanceof Error
            ? err.message
            : 'Failed to change status to Ready. Please try again.'),
      );
    } finally {
      setIsReadying(false);
    }
  };

  return (
    <FormProvider {...methods}>
      <form
        className="flex h-full w-full flex-col"
        onSubmit={methods.handleSubmit(onSubmit)}
      >
        <div className="flex shrink-0 items-center gap-2 px-4 pt-4 pb-2">
          <DataModelTitle id={data.type} uri={data.id} isReady={data.isReady} />
          <DataModelVersionSelect
            version={data.version}
            latestVersion={latestVersion}
            versions={versions}
            onChange={handleVersionChange}
          />
          {isReadOnly && <Badge variant="outline">Read only</Badge>}
          {editMode && <Badge variant="secondary">Editing</Badge>}
          {editMode && previousModel && (
            <span className="text-muted-foreground text-xs">
              v{previousModel.version}의 기존 속성은 유지되며 새 속성 추가만
              가능합니다
            </span>
          )}
        </div>
        <ResizablePanelGroup
          direction={isMobile ? 'vertical' : 'horizontal'}
          className="min-h-0 flex-1"
        >
          <ResizablePanel defaultSize={35} minSize={25}>
            <div className="h-full space-y-4 overflow-auto p-4">
              {errorMessage !== '' && (
                <Alert variant="destructive">
                  <AlertCircle className="size-4" />
                  <AlertDescription>{errorMessage}</AlertDescription>
                </Alert>
              )}
              <DataModelInfo />
            </div>
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel defaultSize={65}>
            <div className="flex h-full min-w-0 flex-col gap-4 overflow-hidden p-4 md:flex-row">
              <DataModelTree />
              {modelSelected.length !== 0 && (
                <DataModelAttribute
                  parentId={modelSelected[0]}
                  id={modelSelected[1]}
                  onClose={() => setModelSelected([])}
                />
              )}
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
        <div className="flex shrink-0 justify-end gap-2 px-4 py-3">
          {isReadOnly ? (
            <span className="text-muted-foreground text-xs">
              이전 버전은 조회만 가능합니다. 수정하려면 최신 버전을 선택하세요.
            </span>
          ) : editMode ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCancel}
              >
                Cancel
              </Button>
              <PendingButton type="submit" size="sm" pending={isUpdating}>
                Save
              </PendingButton>
            </>
          ) : (
            <>
              <PendingButton
                type="button"
                variant="destructive"
                size="sm"
                pending={deleteModelMutation.isPending}
                onClick={handleDelete}
              >
                Delete
              </PendingButton>
              {data.isReady ? (
                <PendingButton
                  type="button"
                  size="sm"
                  pending={versionUpMutation.isPending}
                  onClick={handleVersionUp}
                >
                  Version up to edit
                </PendingButton>
              ) : (
                <>
                  <PendingButton
                    type="button"
                    variant="outline"
                    size="sm"
                    pending={isReadying || putModelReadyMutation.isPending}
                    onClick={handleChangeReady}
                  >
                    Change status to Ready
                  </PendingButton>
                  <Button
                    type="button"
                    size="sm"
                    disabled={isPreviousModelPending}
                    onClick={handleEdit}
                  >
                    Edit
                  </Button>
                </>
              )}
            </>
          )}
        </div>
      </form>
    </FormProvider>
  );
}

export default DataModelDetail;
