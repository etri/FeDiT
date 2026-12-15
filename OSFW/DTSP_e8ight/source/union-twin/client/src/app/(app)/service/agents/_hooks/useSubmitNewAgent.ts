import { useState } from 'react';

import { toast } from '@e8ight/ui/components/ui/sonner';
import { useShallow } from 'zustand/react/shallow';

import { usePostAgentMutation } from '@/apis/agent';
import {
  agentSchema,
  formatAgentIssues,
} from '@/app/(app)/service/agents/_schemas/agent.schema';
import { useAgentStore } from '@/app/(app)/service/agents/_stores/useAgentStore';

export function useSubmitNewAgent() {
  const { agent, agentModel } = useAgentStore(
    useShallow((s) => ({ agent: s.agent, agentModel: s.agentModel })),
  );
  const { mutate, isPending } = usePostAgentMutation();
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const parsed = agentSchema.safeParse(agent);
  const validationError =
    submitAttempted && !parsed.success
      ? formatAgentIssues(parsed.error)
      : undefined;

  function submit(onSuccess: () => void) {
    setSubmitAttempted(true);
    if (!parsed.success) {
      return;
    }

    mutate(
      {
        name: agent.name,
        type: agent.type,
        urlAddress: agent.urlAddress,
        isCustomTopic: true,
        topic: agent.topic,
        models: agentModel,
        ...(agent.type === 'KAFKA'
          ? { sourceTopic: agent.sourceTopic }
          : { method: agent.method, connTerm: agent.connTerm }),
      },
      {
        onSuccess: () => {
          toast.success('Agent created successfully.');
          onSuccess();
        },
      },
    );
  }

  return { submit, isPending, validationError };
}
