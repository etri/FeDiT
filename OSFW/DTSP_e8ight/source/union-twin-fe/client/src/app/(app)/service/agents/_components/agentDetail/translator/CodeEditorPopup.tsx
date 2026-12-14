import { useState } from 'react';

import { Button } from '@e8ight/ui/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@e8ight/ui/components/ui/dialog';
import { Field, FieldLabel } from '@e8ight/ui/components/ui/field';
import { Textarea } from '@e8ight/ui/components/ui/textarea';
import Editor from '@monaco-editor/react';
import { Eye } from 'lucide-react';

import { useCompileTranslatorMutation } from '@/apis/translator';
import { openTranslationPreviewDialog } from '@/app/(app)/service/agents/_components/agentDetail/translator/TranslationPreviewDialog';
import { parseTranslatorCode } from '@/app/(app)/service/agents/_utils/translatorSpec';
import { PendingButton } from '@/components/ui/PendingButton';
import { StaleRegion } from '@/components/ui/StaleRegion';

import type {
  TranslatorCompileRequest,
  TranslatorCompileResponse,
} from '@/apis/translator/translator.types';

const COMPILE_RESULT_MESSAGES: Record<
  number,
  { className?: string; text: string }
> = {
  0: { className: 'text-primary', text: 'Success' },
  1: {
    className: 'text-destructive',
    text: 'Failed compile. Check the error output.',
  },
};

const DEFAULT_COMPILE_MESSAGE = {
  className: 'text-destructive',
  text: 'Compile ended with an unexpected exit code. Check the error output.',
};

function CompileResultMessage({ exitCode }: { exitCode: number }) {
  const { className, text } =
    COMPILE_RESULT_MESSAGES[exitCode] ?? DEFAULT_COMPILE_MESSAGE;
  return <span className={className}>{text}</span>;
}

interface CodeEditorPopupProps {
  open: boolean;
  translateCode: string;
  onChangeCode: (value: string) => void;
  translateName: string;
  modelType: string;
  closeCodeEditor: () => void;
  onSuccessCompile: () => void;
  onFailCompile: () => void;
}

function CodeEditorPopup({
  open,
  translateCode,
  onChangeCode,
  translateName,
  modelType,
  closeCodeEditor,
  onSuccessCompile,
  onFailCompile,
}: CodeEditorPopupProps) {
  const [compileResult, setCompileResult] =
    useState<TranslatorCompileResponse>();

  const [responseText, setResponseText] = useState('');
  const compileTranslatorMutation = useCompileTranslatorMutation();

  const onCompileButtonEvent = () => {
    const payload: TranslatorCompileRequest = {
      name: translateName,
      translateCode,
    };
    compileTranslatorMutation.mutate(payload, {
      onSuccess: (data) => {
        setCompileResult(data);

        const responseText =
          data.exitCode === 0
            ? data.output
            : `${data.output}\n// ==============================|| Error Message ||============================== //\n\n${data.error}`;

        setResponseText(responseText);

        if (data.exitCode === 0) {
          onSuccessCompile();
        } else {
          onFailCompile();
        }
      },
    });
  };

  const openPreview = () => {
    const { spec, warnings } = parseTranslatorCode(translateCode, modelType);
    void openTranslationPreviewDialog({ spec, warnings });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && closeCodeEditor()}>
      <DialogContent className="flex max-h-[85svh] flex-col sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>Translate Code</DialogTitle>
          <DialogDescription>
            Edit the translator code and compile it to validate the current
            implementation.
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="min-h-0 flex-1 space-y-4 overflow-auto">
            <Editor
              value={translateCode}
              height="400px"
              language="java"
              className="border-border w-full border"
              onChange={(value) => onChangeCode(value ?? '')}
            />
            <Field>
              <FieldLabel>
                Response
                {compileResult && (
                  <span className="ml-2 text-sm font-normal">
                    <CompileResultMessage exitCode={compileResult.exitCode} />
                  </span>
                )}
              </FieldLabel>
              <StaleRegion stale={compileTranslatorMutation.isPending}>
                <Textarea rows={10} value={responseText} readOnly />
              </StaleRegion>
            </Field>
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="sm:mr-auto"
            onClick={openPreview}
          >
            <Eye />
            출력 미리보기
          </Button>
          <DialogClose asChild>
            <Button type="button" variant="outline" onClick={closeCodeEditor}>
              Close
            </Button>
          </DialogClose>
          <PendingButton
            type="button"
            onClick={onCompileButtonEvent}
            pending={compileTranslatorMutation.isPending}
          >
            Compile
          </PendingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default CodeEditorPopup;
