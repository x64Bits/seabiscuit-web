import { GetServerSideProps } from "next";
import { useState, useEffect } from "react";
import { withAuth } from "../lib/withAuth";
import { AppLayout } from "../components/AppLayout";
import { AuctionFormDialog } from "../components/AuctionFormDialog";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Plus, Edit, ToggleLeft, ToggleRight, Eye } from "lucide-react";
import { Auction } from "../types/database";
import { supabase } from "../lib/supabaseClient";
import Head from "next/head";
import Link from "next/link";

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

interface AuctionsPageProps {
  user: any;
}

export default function AuctionsPage({ user }: AuctionsPageProps) {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAuction, setEditingAuction] = useState<Auction | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAuctions = async () => {
    try {
      const { data, error } = await supabase
        .from("auctions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setAuctions(data || []);
    } catch (error) {
      console.error("Error al obtener subastas:", error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchAuctions();
      setLoading(false);
    };
    loadData();
  }, []);

  const handleCreateAuction = () => {
    setEditingAuction(null);
    setIsFormOpen(true);
  };

  const handleEditAuction = (auction: Auction) => {
    setEditingAuction(auction);
    setIsFormOpen(true);
  };

  const handleToggleActive = async (
    auctionId: number,
    currentStatus: boolean
  ) => {
    try {
      const { error } = await supabase
        .from("auctions")
        .update({ is_active: !currentStatus })
        .eq("id", auctionId);

      if (error) throw error;
      await fetchAuctions();
    } catch (error) {
      console.error("Error al cambiar estado de subasta:", error);
    }
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setEditingAuction(null);
    fetchAuctions();
  };

  if (loading) {
    return (
      <AppLayout user={user}>
        <div className="flex items-center justify-center h-96">
          <div className="text-muted-foreground">Cargando subastas...</div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout user={user}>
      <Head>
        <title>Panel de Control - Subastas</title>
      </Head>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Gestión de Subastas</h1>
            <p className="text-muted-foreground">
              Gestiona las subastas de caballos y su estado
            </p>
          </div>
          <Button onClick={handleCreateAuction}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva Subasta
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Subastas</CardTitle>
            <CardDescription>
              Lista de todas las subastas en el sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Creado</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auctions.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground"
                    >
                      No se encontraron subastas
                    </TableCell>
                  </TableRow>
                ) : (
                  auctions.map((auction) => (
                    <TableRow key={auction.id}>
                      <TableCell className="font-medium">
                        {auction.name}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={auction.is_active ? "default" : "secondary"}
                        >
                          {auction.is_active ? "Activa" : "Inactiva"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {formatVenezuelaDateTime(auction.created_at)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Link href={`/auctions/${auction.id}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-blue-600 hover:text-blue-700"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditAuction(auction)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleToggleActive(auction.id, auction.is_active)
                            }
                            className={
                              auction.is_active
                                ? "text-orange-600 hover:text-orange-700"
                                : "text-green-600 hover:text-green-700"
                            }
                          >
                            {auction.is_active ? (
                              <ToggleRight className="h-4 w-4" />
                            ) : (
                              <ToggleLeft className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <AuctionFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        auction={editingAuction}
        onSuccess={handleFormSuccess}
      />
    </AppLayout>
  );
}

export const getServerSideProps: GetServerSideProps = withAuth();
