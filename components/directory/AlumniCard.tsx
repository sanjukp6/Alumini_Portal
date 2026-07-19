import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AlumniDirectoryRow } from "@/lib/types";

export function AlumniCard({ alumni }: { alumni: AlumniDirectoryRow }) {
  return (
    <Link href={`/directory/${alumni.id}`}>
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardContent className="space-y-2 pt-6">
          <p className="font-medium">{alumni.full_name}</p>
          <p className="text-sm text-muted-foreground">
            {[alumni.job_title, alumni.current_company]
              .filter(Boolean)
              .join(" at ") || "—"}
          </p>
          <p className="text-sm text-muted-foreground">
            {alumni.department_name}
            {alumni.batch_year ? ` · Class of ${alumni.batch_year}` : ""}
          </p>
          {(alumni.location_city || alumni.location_country) && (
            <p className="text-xs text-muted-foreground">
              {[alumni.location_city, alumni.location_country]
                .filter(Boolean)
                .join(", ")}
            </p>
          )}
          {alumni.skills.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {alumni.skills.slice(0, 3).map((skill) => (
                <Badge key={skill} variant="secondary" className="text-xs">
                  {skill}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
