import { useState, useEffect } from "react";
import { withAuth, AuthProps } from "@/lib/withAuth";
import { AppLayout } from "@/components/AppLayout";
import { supabase } from "@/lib/supabaseClient";
import { Bid, Horse, Auction } from "@/types/database";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TrendingUp, Users, Trophy, DollarSign } from "lucide-react";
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

interface ExtendedBid extends Bid {
  horse?: Horse;
  auction?: Auction;
}

interface DashboardStats {
  totalBids: number;
  activeAuctions: number;
  totalHorses: number;
  highestBid: number;
}

interface HomeProps extends AuthProps {}

export default function Home({ user }: HomeProps) {
  const [recentBids, setRecentBids] = useState<ExtendedBid[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalBids: 0,
    activeAuctions: 0,
    totalHorses: 0,
    highestBid: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch recent bids with horse and auction data
      const { data: bidsData, error: bidsError } = await supabase
        .from("bids")
        .select(
          `
          *,
          horses:horse_number (number, name),
          auctions:auction_id (name, is_active)
        `
        )
        .order("created_at", { ascending: false })
        .limit(10);

      if (bidsError) throw bidsError;

      // Fetch statistics
      const [
        { count: totalBids },
        { count: activeAuctions },
        { count: totalHorses },
        bidsForHighest,
      ] = await Promise.all([
        supabase.from("bids").select("*", { count: "exact", head: true }),
        supabase
          .from("auctions")
          .select("*", { count: "exact", head: true })
          .eq("is_active", true),
        supabase.from("horses").select("*", { count: "exact", head: true }),
        supabase
          .from("bids")
          .select("amount_1, amount_2")
          .order("amount_1", { ascending: false })
          .limit(1),
      ]);

      // Calculate highest bid
      let highestBid = 0;
      if (bidsForHighest.data && bidsForHighest.data.length > 0) {
        const bid = bidsForHighest.data[0];
        highestBid = Math.max(bid.amount_1 || 0, bid.amount_2 || 0);
      }

      setRecentBids(bidsData || []);
      setStats({
        totalBids: totalBids || 0,
        activeAuctions: activeAuctions || 0,
        totalHorses: totalHorses || 0,
        highestBid,
      });
    } catch (err: any) {
      console.error("Error al obtener datos del panel:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getHighestBidAmount = (bid: ExtendedBid) => {
    const amount1 = bid.amount_1 || 0;
    const amount2 = bid.amount_2 || 0;
    return Math.max(amount1, amount2);
  };

  const getWinningPlayer = (bid: ExtendedBid) => {
    const amount1 = bid.amount_1 || 0;
    const amount2 = bid.amount_2 || 0;

    if (amount1 > amount2) {
      return bid.player_1_name || "Jugador 1";
    } else if (amount2 > amount1) {
      return bid.player_2_name || "Jugador 2";
    }
    return "Empate";
  };

  if (loading) {
    return (
      <AppLayout user={user}>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">Cargando panel de control...</p>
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
        <title>Panel de Control - Inicio</title>
      </Head>
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Panel de Control - Seabiscuit
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Resumen de actividad de subastas y apuestas
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total de Apuestas
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBids}</div>
              <p className="text-xs text-muted-foreground">
                Apuestas realizadas en total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Subastas Activas
              </CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeAuctions}</div>
              <p className="text-xs text-muted-foreground">Subastas en curso</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Caballos Registrados
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalHorses}</div>
              <p className="text-xs text-muted-foreground">
                Caballos en el sistema
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Puja Más Alta
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.highestBid > 0 ? formatCurrency(stats.highestBid) : "$0"}
              </div>
              <p className="text-xs text-muted-foreground">
                Cantidad más alta pujada
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Bids Table */}
        <Card>
          <CardHeader>
            <CardTitle>Últimas 10 Apuestas</CardTitle>
            <CardDescription>
              Actividad reciente de apuestas en las subastas
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentBids.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No hay apuestas registradas aún</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subasta</TableHead>
                    <TableHead>Caballo</TableHead>
                    <TableHead>Jugador Ganador</TableHead>
                    <TableHead>Puja Ganadora</TableHead>
                    <TableHead>Fecha</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentBids.map((bid) => (
                    <TableRow key={bid.id}>
                      <TableCell className="font-medium">
                        {bid.auction?.name || `Subasta #${bid.auction_id}`}
                      </TableCell>
                      <TableCell>
                        #{bid.horse_number} - {bid.horse?.name || "Sin nombre"}
                      </TableCell>
                      <TableCell>{getWinningPlayer(bid)}</TableCell>
                      <TableCell className="font-bold text-green-600">
                        {formatCurrency(getHighestBidAmount(bid))}
                      </TableCell>
                      <TableCell>
                        {formatVenezuelaDateTime(bid.created_at)}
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

// Protect this page with authentication
export const getServerSideProps = withAuth();
