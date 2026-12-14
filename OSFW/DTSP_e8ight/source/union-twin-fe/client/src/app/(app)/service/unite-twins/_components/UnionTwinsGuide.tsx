import { cn } from 'cn';

const STEPS = [
  { step: 1, text: '메타데이터 검색에서 조합할 단일 트윈 객체를 담습니다' },
  { step: 2, text: '왼쪽 목록에서 스키마를 추가하고 속성을 확인합니다' },
  { step: 3, text: '연합 디지털 트윈을 선택하고 정보를 입력해 생성합니다' },
] as const;

export function UnionTwinsGuide() {
  return (
    <div className="border-border bg-muted/30 flex shrink-0 flex-col gap-2.5 rounded-lg border px-4 py-3 lg:flex-row lg:items-center lg:gap-5">
      <p className="text-foreground shrink-0 text-sm">
        <span className="text-foreground font-bold">연합트윈 객체 생성</span> —
        여러 단일 트윈 객체를 조합해 연합트윈 객체와 데이터 모델을 만듭니다.
      </p>
      <div className="flex flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-4">
        {STEPS.map(({ step, text }) => (
          <div key={step} className="flex items-center gap-2">
            <span
              className={cn(
                'bg-primary text-primary-foreground flex size-5 shrink-0',
                'items-center justify-center rounded-full font-bold',
              )}
            >
              {step}
            </span>
            <span className="text-muted-foreground text-xs">{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
