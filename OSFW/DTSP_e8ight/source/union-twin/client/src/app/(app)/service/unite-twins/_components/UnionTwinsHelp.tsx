import { Button } from '@e8ight/ui/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@e8ight/ui/components/ui/popover';
import { cn } from 'cn';
import { CircleHelp } from 'lucide-react';

const PROCESS_STEPS = [
  {
    title: '속성 확인',
    text: '속성 관리에 등록된 속성 목록을 불러와 연합트윈 필수 속성을 확인합니다.',
  },
  {
    title: '연합트윈 객체 등록',
    text: '선택한 연합 디지털 트윈에 연합트윈 객체를 메타데이터로 등록하고 객체 ID를 발급받습니다.',
  },
  {
    title: '단일 트윈 모델 생성',
    text: '담은 단일 트윈 객체마다 데이터 모델을 만듭니다. 이미 있으면 속성을 비교해 재사용합니다.',
  },
  {
    title: '연합트윈 모델 생성',
    text: '필수 속성과 병합한 속성으로 모델을 만들고 hasTwin 관계로 단일 트윈 모델을 연결합니다.',
  },
] as const;

const NEXT_STEPS = [
  '데이터 모델링에서 Ready 처리',
  '컨텍스트에 모델 등록',
  '수집 설정에서 Kafka 에이전트 생성 (토픽 FDO_객체ID)',
] as const;

const NOTES = [
  '연합 디지털 트윈이 메타데이터에 먼저 등록되어 있어야 합니다.',
  '첫 번째 객체 ID는 KR-XXXXXX-XXXX 형식이어야 합니다.',
  '중간에 실패하면 같은 화면에서 다시 생성할 때 이미 등록된 객체를 재사용합니다.',
] as const;

export function UnionTwinsHelp() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label="연합트윈 객체 생성 과정 안내"
        >
          <CircleHelp className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[380px] space-y-4 p-4">
        <div className="space-y-1">
          <p className="text-primary text-sm font-bold tracking-[.03em]">
            생성 버튼을 누르면
          </p>
          <p className="text-muted-foreground text-xs">
            아래 순서로 처리되며 모두 완료되면 알림이 표시됩니다.
          </p>
        </div>
        <ol className="space-y-2.5">
          {PROCESS_STEPS.map(({ title, text }, index) => (
            <li key={title} className="flex gap-2.5">
              <span
                className={cn(
                  'bg-primary text-primary-foreground flex size-5 shrink-0',
                  'items-center justify-center rounded-full text-xs font-bold',
                )}
              >
                {index + 1}
              </span>
              <div className="space-y-0.5">
                <p className="text-foreground text-sm font-bold">{title}</p>
                <p className="text-muted-foreground text-xs">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="space-y-1.5">
          <p className="text-primary text-sm font-bold tracking-[.03em]">
            생성 이후
          </p>
          <ul className="list-disc space-y-1 pl-4">
            {NEXT_STEPS.map((text) => (
              <li key={text} className="text-muted-foreground text-xs">
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-1.5">
          <p className="text-primary text-sm font-bold tracking-[.03em]">
            유의사항
          </p>
          <ul className="list-disc space-y-1 pl-4">
            {NOTES.map((text) => (
              <li key={text} className="text-muted-foreground text-xs">
                {text}
              </li>
            ))}
          </ul>
        </div>
      </PopoverContent>
    </Popover>
  );
}
