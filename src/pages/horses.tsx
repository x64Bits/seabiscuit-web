import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { withAuth, AuthProps } from "@/lib/withAuth";
import { AppLayout } from "@/components/AppLayout";
import { HorseFormDialog } from "@/components/HorseFormDialog";
import { Horse } from "@/types/database";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Plus } from "lucide-react";
import Head from "next/head";

// Function to format date and time in Venezuela timezone (GMT-4)
const formatVenezuelaDateTime = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString("es-VE", {
    timeZone: "America/Caracas",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

interface HorsesPageProps extends AuthProps {}

export default function HorsesPage({ user }: HorsesPageProps) {
  const [horses, setHorses] = useState<Horse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHorses = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("horses")
        .select("*")
        .order("number", { ascending: true });

      if (error) {
        throw error;
      }

      setHorses(data || []);
    } catch (err: any) {
      console.error("Error al obtener caballos:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteHorse = async (id: number) => {
    if (!confirm("¿Estás seguro que deseas eliminar este caballo?")) {
      return;
    }

    try {
      const { error } = await supabase.from("horses").delete().eq("id", id);

      if (error) {
        throw error;
      }

      await fetchHorses();
    } catch (err: any) {
      console.error("Error al eliminar caballo:", err);
      alert(`Error al eliminar: ${err.message}`);
    }
  };

  useEffect(() => {
    fetchHorses();
  }, []);

  if (loading) {
    return (
      <AppLayout user={user}>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">Cargando caballos...</p>
        </div>
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout user={user}>
        <div className="flex items-center justify-center h-64">
          <p className="text-red-500">Error: {error}</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout user={user}>
      <Head>
        <title>Panel de Control - Caballos</title>
      </Head>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Gestión de Caballos
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Administra la información de los caballos
            </p>
          </div>
          <HorseFormDialog onSuccess={fetchHorses} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Caballos</CardTitle>
            <CardDescription>
              {horses.length === 0
                ? "No hay caballos registrados"
                : `${horses.length} caballo${
                    horses.length !== 1 ? "s" : ""
                  } registrado${horses.length !== 1 ? "s" : ""}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {horses.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">
                  No hay caballos registrados aún
                </p>
                <HorseFormDialog
                  onSuccess={fetchHorses}
                  trigger={
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Agregar Primer Caballo
                    </Button>
                  }
                />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Fecha de Registro</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {horses.map((horse) => (
                    <TableRow key={horse.id}>
                      <TableCell className="font-medium">
                        #{horse.number}
                      </TableCell>
                      <TableCell>{horse.name || "Sin nombre"}</TableCell>
                      <TableCell>
                        {formatVenezuelaDateTime(horse.created_at)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <HorseFormDialog
                            horse={horse}
                            onSuccess={fetchHorses}
                            trigger={
                              <Button variant="outline" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                            }
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteHorse(horse.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

export const getServerSideProps = withAuth();
