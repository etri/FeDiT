'use client';

import { Controller, useForm } from 'react-hook-form';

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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@e8ight/ui/components/ui/field';
import { Input } from '@e8ight/ui/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@e8ight/ui/components/ui/select';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { overlay } from 'overlay-kit';

import { adminQueries, useUpdateUserMutation } from '@/apis/admin';
import { OrganizationSelect } from '@/app/(app)/admin/users/_components/OrganizationSelect';
import { ROLE_LABELS } from '@/app/(app)/admin/users/_constants/users';
import {
  editUserSchema,
  ORG_NONE_VALUE,
  ORG_OTHER_VALUE,
  resolveOrganization,
} from '@/app/(app)/admin/users/_schemas/user.schema';
import { RegionError } from '@/components/common/RegionError';
import { DelayedSpinner } from '@/components/ui/DelayedSpinner';
import { PendingButton } from '@/components/ui/PendingButton';

import type { EditUserValues } from '@/app/(app)/admin/users/_schemas/user.schema';
import type { AdminOrganization, AdminUser } from '@/types/admin';

function EditUserForm({
  user,
  organizations,
  onClose,
}: {
  user: AdminUser;
  organizations: AdminOrganization[];
  onClose: (result: boolean) => void;
}) {
  const updateUser = useUpdateUserMutation();

  const isKnownOrg =
    !user.organization ||
    organizations.some((o) => o.name === user.organization);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<EditUserValues>({
    resolver: zodResolver(editUserSchema),
    mode: 'onTouched',
    defaultValues: {
      name: user.name,
      organization: isKnownOrg
        ? (user.organization ?? ORG_NONE_VALUE)
        : ORG_OTHER_VALUE,
      customOrganization: isKnownOrg ? '' : (user.organization ?? ''),
      phoneNumber: user.phoneNumber ?? '',
      role: user.role,
    },
  });

  const isOtherOrg = watch('organization') === ORG_OTHER_VALUE;

  const onSubmit = handleSubmit((values) => {
    updateUser.mutate(
      {
        id: user.id,
        payload: {
          name: values.name,
          organization: resolveOrganization(
            values.organization,
            values.customOrganization,
          ),
          phoneNumber: values.phoneNumber || null,
          role: values.role,
        },
      },
      { onSuccess: () => onClose(true) },
    );
  });

  return (
    <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
      <FieldGroup className="min-h-0 flex-1 overflow-y-auto">
        <FieldSet>
          <FieldLegend variant="label">신원 정보</FieldLegend>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="edit-user-email">이메일</FieldLabel>
              <Input id="edit-user-email" value={user.email} disabled />
              <FieldDescription>이메일은 변경할 수 없습니다</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-user-name">이름</FieldLabel>
              <Input
                id="edit-user-name"
                aria-invalid={!!errors.name}
                {...register('name')}
              />
              <FieldError errors={[errors.name]} />
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-user-phone">연락처</FieldLabel>
              <Input
                id="edit-user-phone"
                type="tel"
                placeholder="010-1234-5678"
                {...register('phoneNumber')}
              />
            </Field>
          </FieldGroup>
        </FieldSet>

        <FieldSet>
          <FieldLegend variant="label">소속</FieldLegend>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="edit-user-org">소속 기관</FieldLabel>
              <Controller
                control={control}
                name="organization"
                render={({ field }) => (
                  <OrganizationSelect
                    id="edit-user-org"
                    value={field.value || ORG_NONE_VALUE}
                    onChange={field.onChange}
                    organizations={organizations}
                  />
                )}
              />
            </Field>

            {isOtherOrg && (
              <Field>
                <FieldLabel htmlFor="edit-user-custom-org">
                  기관명 직접 입력
                </FieldLabel>
                <Input
                  id="edit-user-custom-org"
                  placeholder="기관명을 입력하세요"
                  {...register('customOrganization')}
                />
              </Field>
            )}
          </FieldGroup>
        </FieldSet>

        <FieldSet>
          <FieldLegend variant="label">계정 권한</FieldLegend>
          <Field>
            <FieldLabel htmlFor="edit-user-role">역할</FieldLabel>
            <Controller
              control={control}
              name="role"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="edit-user-role">
                    <SelectValue placeholder="역할을 선택하세요" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ROLE_LABELS).map(([role, label]) => (
                      <SelectItem key={role} value={role}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={[errors.role]} />
          </Field>
        </FieldSet>
      </FieldGroup>

      <DialogFooter className="mt-6">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            onClick={() => onClose(false)}
          >
            취소
          </Button>
        </DialogClose>
        <PendingButton type="submit" pending={updateUser.isPending}>
          저장
        </PendingButton>
      </DialogFooter>
    </form>
  );
}

function EditUserFormLoader({
  user,
  onClose,
}: {
  user: AdminUser;
  onClose: (result: boolean) => void;
}) {
  const {
    data: organizations,
    error,
    refetch,
  } = useQuery(adminQueries.organizations());

  if (organizations) {
    return (
      <EditUserForm
        user={user}
        organizations={organizations}
        onClose={onClose}
      />
    );
  }

  if (error) {
    return (
      <RegionError
        error={error}
        onRetry={() => refetch()}
        title="소속 기관 목록을 불러오지 못했습니다"
      />
    );
  }

  return (
    <div className="flex h-40 items-center justify-center">
      <DelayedSpinner className="text-muted-foreground size-5" />
    </div>
  );
}

export function openEditUserDialog(user: AdminUser) {
  return overlay.openAsync<boolean>(({ isOpen, close }) => (
    <Dialog open={isOpen} onOpenChange={(v) => !v && close(false)}>
      <DialogContent className="flex max-h-[85svh] flex-col sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>사용자 수정</DialogTitle>
          <DialogDescription>사용자 정보와 역할을 수정합니다</DialogDescription>
        </DialogHeader>
        <EditUserFormLoader user={user} onClose={close} />
      </DialogContent>
    </Dialog>
  ));
}
