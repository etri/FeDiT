'use client';

import { Button } from '@e8ight/ui/components/ui/button';
import { Plus } from 'lucide-react';

import { openCreateUserDialog } from '@/app/(app)/admin/users/_components/CreateUserDialog';

export default function CreateUserButton() {
  return (
    <Button type="button" onClick={() => openCreateUserDialog()}>
      <Plus className="size-4" />
      사용자 생성
    </Button>
  );
}
