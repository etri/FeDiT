import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@e8ight/ui/components/ui/button';
import { openConfirmDialog } from '@e8ight/ui/components/ui/confirm-dialog';
import { Field, FieldError, FieldLabel } from '@e8ight/ui/components/ui/field';
import { Input } from '@e8ight/ui/components/ui/input';
import { Separator } from '@e8ight/ui/components/ui/separator';
import { toast } from '@e8ight/ui/components/ui/sonner';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Code,
  FlaskConical,
  Info,
  Pencil,
  ScrollText,
  Trash2,
  Wand2,
} from 'lucide-react';

import {
  translatorQueries,
  useDeleteTranslatorMutation,
  useUpdateTranslatorMutation,
} from '@/apis/translator';
import CodeEditorPopup from '@/app/(app)/service/agents/_components/agentDetail/translator/CodeEditorPopup';
import CodeViewerPopup from '@/app/(app)/service/agents/_components/agentDetail/translator/CodeViewerPopup';
import { openNoCodeMappingDialog } from '@/app/(app)/service/agents/_components/agentDetail/translator/NoCodeMappingDialog';
import { isTranslatorRunning } from '@/app/(app)/service/agents/_components/agentDetail/translator/translatorStatus';
import { openTranslatorTestDialog } from '@/app/(app)/service/agents/_components/agentDetail/translator/TranslatorTestDialog';
import { openLogDialog } from '@/app/(app)/service/agents/_components/LogDialog';
import {
  translatorUpdateSchema,
  type TranslatorUpdateFormValues,
} from '@/app/(app)/service/agents/_schemas/translator.schema';
import { PendingButton } from '@/components/ui/PendingButton';
import { convertFullDateTimeFromString } from '@/lib/date';

import type { AgentModel } from '@/apis/agent';
import type {
  TranslatorType,
  TranslatorUpdateRequest,
} from '@/apis/translator/translator.types';

interface TranslatorDetailProps {
  translator: TranslatorType;
  modelInfoList: AgentModel[];
  isEdit: boolean;
  onChangeIsEdit: () => void;
}

function TranslatorDetail({
  translator,
  modelInfoList,
  isEdit,
  onChangeIsEdit,
}: TranslatorDetailProps) {
  const [codePopupToggle, setCodePopupToggle] = useState(false);
  const [successCompile, setSuccessCompile] = useState<null | boolean>(null);

  const sourceTopicId = useId();
  const targetTopicId = useId();

  const deleteTranslatorMutation = useDeleteTranslatorMutation();
  const updateTranslatorMutation = useUpdateTranslatorMutation();

  const currentValues = () => ({
    sourceTopic: translator.sourceTopic ?? '',
    targetTopic: translator.targetTopic ?? '',
    translateCode: translator.translateCode,
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    getValues,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<TranslatorUpdateFormValues>({
    resolver: zodResolver(translatorUpdateSchema),
    defaultValues: currentValues(),
    mode: 'onTouched',
  });

  const isRunning = isTranslatorRunning(translator.status);

  const openNoCodeMapping = async () => {
    const code = await openNoCodeMappingDialog({
      className: translator.name,
      modelType: translator.modelType,
      translateCode: getValues('translateCode'),
    });
    if (code) {
      setValue('translateCode', code);
      setSuccessCompile(null);
      toast.success(
        '코드를 생성했습니다. Edit Code에서 Compile로 확인해주세요.',
      );
    }
  };

  const handleEdit = () => {
    reset(currentValues());
    setSuccessCompile(null);
    onChangeIsEdit();
  };

  const handleDelete = async () => {
    const confirmed = await openConfirmDialog({
      title: 'Confirm Delete',
      message: `Delete "${translator.name}"?`,
      confirmText: 'Delete',
    });
    if (!confirmed) {
      return;
    }
    deleteTranslatorMutation.mutate(translator.id, {
      onSuccess: () => toast.success('Translator deleted.'),
    });
  };

  const submitUpdate = handleSubmit((values) => {
    const context = modelInfoList.find(
      (el) => el.modelType === translator.modelType,
    )?.context;

    if (context === undefined) {
      setError('root', {
        message: `No context found for model type "${translator.modelType}". Link the model to this agent and try again.`,
      });
      return;
    }

    if (
      values.translateCode !== translator.translateCode &&
      successCompile !== true
    ) {
      setError('translateCode', {
        message: 'Compile the translate code before saving.',
      });
      return;
    }

    const payload: TranslatorUpdateRequest = {
      agentId: translator.agentId,
      name: translator.name,
      modelType: translator.modelType,
      context,
      translateCode: values.translateCode,
      isCustomTopic: true,
      sourceTopic: values.sourceTopic,
      targetTopic: values.targetTopic === '' ? undefined : values.targetTopic,
    };

    updateTranslatorMutation.mutate(
      { translatorId: translator.id, payload },
      {
        onSuccess: () => {
          setSuccessCompile(null);
          onChangeIsEdit();
          toast.success('Translator updated.');
        },
      },
    );
  });

  return (
    <form onSubmit={submitUpdate} className="border-border border-t px-4 py-4">
      <fieldset
        disabled={updateTranslatorMutation.isPending}
        className="space-y-3"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input value={translator.name} readOnly />
          </Field>
          <Field>
            <FieldLabel>Model Type</FieldLabel>
            <Input value={translator.modelType} readOnly />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field>
            <FieldLabel>ID</FieldLabel>
            <Input value={String(translator.id)} readOnly />
          </Field>
          <Field>
            <FieldLabel>Agent ID</FieldLabel>
            <Input value={String(translator.agentId)} readOnly />
          </Field>
          <Field>
            <FieldLabel>PID</FieldLabel>
            <Input
              value={translator.pid === null ? '-' : String(translator.pid)}
              readOnly
            />
          </Field>
          <Field>
            <FieldLabel>Last Translation</FieldLabel>
            <Input
              value={
                translator.lastSignalDatetime
                  ? convertFullDateTimeFromString(translator.lastSignalDatetime)
                  : '-'
              }
              readOnly
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={sourceTopicId}>Source Topic</FieldLabel>
            {isEdit ? (
              <Input id={sourceTopicId} readOnly {...register('sourceTopic')} />
            ) : (
              <Input value={translator.sourceTopic || '-'} readOnly />
            )}
            <FieldError errors={[errors.sourceTopic]} />
          </Field>

          <Field>
            <FieldLabel htmlFor={targetTopicId}>Target Topic</FieldLabel>
            {isEdit ? (
              <Input id={targetTopicId} readOnly {...register('targetTopic')} />
            ) : (
              <Input value={translator.targetTopic || '-'} readOnly />
            )}
            <FieldError errors={[errors.targetTopic]} />
          </Field>
        </div>

        <Field data-invalid={!!errors.translateCode}>
          <FieldLabel>Translate Code</FieldLabel>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => setCodePopupToggle(true)}
            >
              <Code className="size-3.5" />
              {isEdit ? 'Edit Code' : 'View Code'}
            </Button>
            {isEdit && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={() => void openNoCodeMapping()}
              >
                <Wand2 className="size-3.5" />
                노코드 매핑
              </Button>
            )}
            {successCompile === true && (
              <strong className="text-primary text-sm">Compiled</strong>
            )}
            {successCompile === false && (
              <strong className="text-destructive text-sm">
                Failed compile. Check your code.
              </strong>
            )}
          </div>
          <FieldError errors={[errors.translateCode]} />
        </Field>
      </fieldset>

      <Separator className="my-4" />

      <div className="flex items-center justify-end gap-2">
        {isEdit && errors.root && (
          <FieldError className="mr-auto">{errors.root.message}</FieldError>
        )}
        {!isEdit && isRunning && (
          <span className="text-muted-foreground mr-auto flex items-center gap-1.5 text-xs">
            <Info className="size-3.5 shrink-0" />
            Stop the translator to edit or delete it.
          </span>
        )}
        {isEdit ? (
          <>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onChangeIsEdit}
              disabled={updateTranslatorMutation.isPending}
            >
              Cancel
            </Button>
            <PendingButton
              key="save"
              type="submit"
              size="sm"
              pending={updateTranslatorMutation.isPending}
            >
              Save
            </PendingButton>
          </>
        ) : (
          <>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="gap-1.5"
              onClick={() =>
                void openLogDialog({
                  title: `${translator.name} Logs`,
                  modelTypes: [translator.modelType],
                  options: (startLineNum) =>
                    translatorQueries.logs(translator.id, startLineNum),
                  failLogModelType: translator.modelType,
                })
              }
            >
              <ScrollText className="size-3.5" />
              Logs
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="gap-1.5"
              onClick={() =>
                void openTranslatorTestDialog({
                  translatorId: translator.id,
                  translatorName: translator.name,
                })
              }
            >
              <FlaskConical className="size-3.5" />
              Test
            </Button>
            <Button
              key="edit"
              type="button"
              size="sm"
              variant="outline"
              className="gap-1.5"
              disabled={isRunning}
              onClick={handleEdit}
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
            <PendingButton
              type="button"
              size="sm"
              variant="destructive"
              className="gap-1.5"
              onClick={handleDelete}
              pending={deleteTranslatorMutation.isPending}
              disabled={isRunning}
            >
              <Trash2 className="size-3.5" />
              Delete
            </PendingButton>
          </>
        )}
      </div>

      {isEdit ? (
        <CodeEditorPopup
          open={codePopupToggle}
          translateCode={watch('translateCode')}
          onChangeCode={(value) => {
            setValue('translateCode', value);
            setSuccessCompile(null);
          }}
          translateName={translator.name}
          modelType={translator.modelType}
          closeCodeEditor={() => setCodePopupToggle(false)}
          onSuccessCompile={() => {
            setSuccessCompile(true);
            clearErrors('translateCode');
          }}
          onFailCompile={() => setSuccessCompile(false)}
        />
      ) : (
        <CodeViewerPopup
          open={codePopupToggle}
          translateCode={translator.translateCode}
          closeCodeViewer={() => setCodePopupToggle(false)}
        />
      )}
    </form>
  );
}

export default TranslatorDetail;
