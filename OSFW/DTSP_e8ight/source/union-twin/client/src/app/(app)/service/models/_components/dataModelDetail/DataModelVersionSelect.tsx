import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@e8ight/ui/components/ui/select';

import type { IDataModelListItem } from '@/apis/model';

interface DataModelVersionSelectProps {
  version: string;
  latestVersion: string | undefined;
  versions: IDataModelListItem[];
  onChange: (version: string) => void;
}

function DataModelVersionSelect({
  version,
  latestVersion,
  versions,
  onChange,
}: DataModelVersionSelectProps) {
  return (
    <Select value={version} onValueChange={onChange}>
      <SelectTrigger size="sm" aria-label="Data model version">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {versions.length === 0 && (
          <SelectItem value={version}>v{version}</SelectItem>
        )}
        {versions.map((item) => (
          <SelectItem key={item.version} value={item.version}>
            v{item.version}
            {item.version === latestVersion && ' (latest)'}
            {item.isReady && ' · Ready'}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default DataModelVersionSelect;
