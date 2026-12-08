import { collectorLabels } from "@/lib/collectorDisplay";

export function CollectorArtworkHeading({ title, artistName, nationality, artistFirst = false }: {
  title: string;
  artistName?: string | null;
  nationality?: string | null;
  artistFirst?: boolean;
}) {
  const labels = collectorLabels({ title, artist_name: artistName }, artistFirst);
  return (
    <div className="min-w-0 flex-1 break-words">
      <h3 className="text-sm font-medium leading-tight">{labels.primary}</h3>
      {labels.secondary && <p className="text-xs text-muted-foreground mt-1">{labels.secondary}</p>}
      {nationality && <p className="text-xs text-muted-foreground mt-0.5">{nationality}</p>}
    </div>
  );
}