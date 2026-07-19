import { getAllProfiles } from "@/lib/data/admin";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function AdminUsersPage() {
  const profiles = await getAllProfiles();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">All members</h1>
        <p className="mt-1 text-muted-foreground">{profiles.length} profiles</p>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Batch year</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {profiles.map((p) => (
              <TableRow key={p.id}>
                <TableCell>{p.full_name ?? "—"}</TableCell>
                <TableCell>{p.email}</TableCell>
                <TableCell className="capitalize">{p.role}</TableCell>
                <TableCell>{p.batch_year ?? "—"}</TableCell>
                <TableCell>
                  <Badge variant={p.is_claimed ? "default" : "outline"}>
                    {p.is_claimed ? "Claimed" : "Unclaimed"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
