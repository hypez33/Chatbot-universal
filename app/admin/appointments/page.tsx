import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prisma } from "@/lib/db/prisma";
import { formatDateTime } from "@/lib/utils";

export default async function AdminAppointmentsPage() {
  const appointments = await prisma.appointmentRequest.findMany({
    include: { bot: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Terminanfragen</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Bot</TableHead>
              <TableHead>Kontakt</TableHead>
              <TableHead>Wunschdatum</TableHead>
              <TableHead>Anliegen</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Erstellt</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.map((appointment) => (
              <TableRow key={appointment.id}>
                <TableCell>{appointment.name}</TableCell>
                <TableCell>{appointment.bot.name}</TableCell>
                <TableCell>
                  <div className="text-sm text-slate-300">
                    <p>{appointment.email ?? "keine E-Mail"}</p>
                    <p>{appointment.phone ?? "keine Nummer"}</p>
                  </div>
                </TableCell>
                <TableCell>{appointment.preferredDateText ?? "nicht angegeben"}</TableCell>
                <TableCell>{appointment.concern}</TableCell>
                <TableCell>{appointment.status}</TableCell>
                <TableCell>{formatDateTime(appointment.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
