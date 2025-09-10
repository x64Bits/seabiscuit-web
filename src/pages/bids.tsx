import { GetServerSideProps } from "next";
import { useState, useEffect } from "react";
import { withAuth } from "../lib/withAuth";
import { AppLayout } from "../components/AppLayout";
import { BidFormDialog } from "../components/BidFormDialog";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import { Badge } from "../components/ui/badge";
import { Plus, Edit, Trash2, RotateCcw } from "lucide-react";
import { Bid, Auction, Horse } from "../types/database";
import { supabase } from "../lib/supabaseClient";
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

interface BidsPageProps {
  user: any;
}

export default function BidsPage({ user }: BidsPageProps) {
  const [activeBids, setActiveBids] = useState<Bid[]>([]);
  const [cancelledBids, setCancelledBids] = useState<Bid[]>([]);
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [horses, setHorses] = useState<Horse[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBid, setEditingBid] = useState<Bid | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchBids = async () => {
    try {
      const { data: bidsData, error } = await supabase
        .from("bids")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const active = bidsData?.filter((bid) => !bid.deleted_at) || [];
      const cancelled = bidsData?.filter((bid) => bid.deleted_at) || [];

      setActiveBids(active);
      setCancelledBids(cancelled);
    } catch (error) {
      console.error("Error al obtener apuestas:", error);
    }
  };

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

  const fetchHorses = async () => {
    try {
      const { data, error } = await supabase
        .from("horses")
        .select("*")
        .order("number", { ascending: true });

      if (error) throw error;
      setHorses(data || []);
    } catch (error) {
      console.error("Error al obtener caballos:", error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchBids(), fetchAuctions(), fetchHorses()]);
      setLoading(false);
    };
    loadData();
  }, []);

  const handleCreateBid = () => {
    setEditingBid(null);
    setIsFormOpen(true);
  };

  const handleEditBid = (bid: Bid) => {
    setEditingBid(bid);
    setIsFormOpen(true);
  };

  const handleDeleteBid = async (bidId: number) => {
    if (!confirm("¿Estás seguro que deseas cancelar esta puja?")) return;

    try {
      const { error } = await supabase
        .from("bids")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", bidId);

      if (error) throw error;
      await fetchBids();
    } catch (error) {
      console.error("Error al cancelar puja:", error);
    }
  };

  const handleRestoreBid = async (bidId: number) => {
    if (!confirm("¿Estás seguro que deseas restaurar esta puja?")) return;

    try {
      const { error } = await supabase
        .from("bids")
        .update({ deleted_at: null })
        .eq("id", bidId);

      if (error) throw error;
      await fetchBids();
    } catch (error) {
      console.error("Error al restaurar puja:", error);
    }
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setEditingBid(null);
    fetchBids();
  };

  const getAuctionName = (auctionId: number) => {
    const auction = auctions.find((a) => a.id === auctionId);
    return auction?.name || `Auction ${auctionId}`;
  };

  const getHorseName = (horseNumber: number) => {
    const horse = horses.find((h) => h.number === horseNumber);
    return horse?.name || `Horse #${horseNumber}`;
  };

  const formatCurrency = (amount: number | null) => {
    if (!amount) return "-";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const BidTable = ({
    bids,
    showActions,
    isActive,
  }: {
    bids: Bid[];
    showActions: boolean;
    isActive: boolean;
  }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Subasta</TableHead>
          <TableHead>Caballo</TableHead>
          <TableHead>1era Pizarra</TableHead>
          <TableHead>Monto 1</TableHead>
          <TableHead>2da Pizarra</TableHead>
          <TableHead>Monto 2</TableHead>
          <TableHead>Fecha</TableHead>
          {!isActive && <TableHead>Cancelada</TableHead>}
          {showActions && <TableHead>Acciones</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {bids.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={showActions ? (isActive ? 8 : 9) : isActive ? 7 : 8}
              className="text-center text-muted-foreground"
            >
              {isActive
                ? "No se encontraron apuestas activas"
                : "No se encontraron apuestas canceladas"}
            </TableCell>
          </TableRow>
        ) : (
          bids.map((bid) => (
            <TableRow key={bid.id}>
              <TableCell className="font-medium">
                {getAuctionName(bid.auction_id)}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">#{bid.horse_number}</Badge>
                  <span>{getHorseName(bid.horse_number)}</span>
                </div>
              </TableCell>
              <TableCell>{bid.player_1_name || "-"}</TableCell>
              <TableCell className="font-mono">
                {formatCurrency(bid.amount_1)}
              </TableCell>
              <TableCell>{bid.player_2_name || "-"}</TableCell>
              <TableCell className="font-mono">
                {formatCurrency(bid.amount_2)}
              </TableCell>
              <TableCell>{formatVenezuelaDateTime(bid.created_at)}</TableCell>
              {!isActive && (
                <TableCell>
                  {bid.deleted_at
                    ? formatVenezuelaDateTime(bid.deleted_at)
                    : "-"}
                </TableCell>
              )}
              {showActions && (
                <TableCell>
                  <div className="flex items-center gap-2">
                    {isActive ? (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditBid(bid)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteBid(bid.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRestoreBid(bid.id)}
                        className="text-green-600 hover:text-green-700"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );

  if (loading) {
    return (
      <AppLayout user={user}>
        <div className="flex items-center justify-center h-96">
          <div className="text-muted-foreground">Cargando apuestas...</div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout user={user}>
      <Head>
        <title>Panel de Control - Apuestas</title>
      </Head>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Gestión de Apuestas</h1>
            <p className="text-muted-foreground">
              Gestiona las apuestas de subastas y visualiza las canceladas
            </p>
          </div>
          <Button onClick={handleCreateBid}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva Apuesta
          </Button>
        </div>

        <Tabs defaultValue="active" className="space-y-4">
          <TabsList>
            <TabsTrigger value="active">
              Apuestas Activas ({activeBids.length})
            </TabsTrigger>
            <TabsTrigger value="cancelled">
              Apuestas Canceladas ({cancelledBids.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Apuestas Activas</CardTitle>
                <CardDescription>
                  Apuestas actuales activas en el sistema
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BidTable
                  bids={activeBids}
                  showActions={true}
                  isActive={true}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cancelled" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Apuestas Canceladas</CardTitle>
                <CardDescription>
                  Apuestas canceladas anteriormente que pueden ser restauradas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BidTable
                  bids={cancelledBids}
                  showActions={true}
                  isActive={false}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <BidFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        bid={editingBid}
        onSuccess={handleFormSuccess}
        auctions={auctions}
        horses={horses}
      />
    </AppLayout>
  );
}

export const getServerSideProps: GetServerSideProps = withAuth();
