import { GetServerSideProps } from "next";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { withAuth, AuthProps } from "../../lib/withAuth";
import { AppLayout } from "../../components/AppLayout";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import { ArrowLeft, Eye } from "lucide-react";
import { Auction, Bid, Horse } from "../../types/database";
import { supabase } from "../../lib/supabaseClient";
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

// Function to format currency
const formatCurrency = (amount: number | null) => {
  if (!amount) return "$0.00";
  return new Intl.NumberFormat("es-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
};

interface ExtendedBid extends Bid {
  horse?: Horse;
}

interface AuctionDetailsProps extends AuthProps {
  auctionId: string;
}

export default function AuctionDetails({
  user,
  auctionId,
}: AuctionDetailsProps) {
  const router = useRouter();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [bids, setBids] = useState<ExtendedBid[]>([]);
  const [horses, setHorses] = useState<Horse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAuctionDetails = async () => {
    try {
      setLoading(true);

      // Fetch auction details
      const { data: auctionData, error: auctionError } = await supabase
        .from("auctions")
        .select("*")
        .eq("id", auctionId)
        .single();

      if (auctionError) throw auctionError;

      // Fetch bids for this auction
      const { data: bidsData, error: bidsError } = await supabase
        .from("bids")
        .select("*")
        .eq("auction_id", auctionId)
        .is("deleted_at", null)
        .order("horse_number", { ascending: true });

      if (bidsError) throw bidsError;

      // Fetch all horses
      const { data: horsesData, error: horsesError } = await supabase
        .from("horses")
        .select("*")
        .order("number", { ascending: true });

      if (horsesError) throw horsesError;

      setAuction(auctionData);
      setBids(bidsData || []);
      setHorses(horsesData || []);
    } catch (err: any) {
      console.error("Error al obtener detalles de subasta:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (auctionId) {
      fetchAuctionDetails();
    }
  }, [auctionId]);

  const getHorseName = (horseNumber: number) => {
    const horse = horses.find((h) => h.number === horseNumber);
    return horse?.name || "Sin nombre";
  };

  const getBidForHorse = (horseNumber: number) => {
    return bids.find((bid) => bid.horse_number === horseNumber);
  };

  // Calculate totals
  const total1eraPizarra = bids.reduce(
    (sum, bid) => sum + (bid.amount_1 || 0),
    0
  );
  const total2daPizarra = bids.reduce(
    (sum, bid) => sum + (bid.amount_2 || 0),
    0
  );
  const poteAcumulado = total1eraPizarra + total2daPizarra;

  // Create table data for all horses (15 rows)
  const tableData = Array.from({ length: 15 }, (_, index) => {
    const horseNumber = index + 1;
    const horse = horses.find((h) => h.number === horseNumber);
    const bid = getBidForHorse(horseNumber);

    return {
      number: horseNumber,
      name: horse?.name || "Sin registrar",
      bid,
    };
  });

  if (loading) {
    return (
      <AppLayout user={user}>
        <div className="flex items-center justify-center h-96">
          <div className="text-muted-foreground">
            Cargando detalles de subasta...
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error || !auction) {
    return (
      <AppLayout user={user}>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-red-500 mb-4">
              {error || "No se pudo cargar la subasta"}
            </p>
            <Link href="/auctions">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver a Subastas
              </Button>
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/auctions">
              <Button variant="outline" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">{auction.name}</h1>
              <div className="flex items-center gap-4 mt-2">
                <Badge variant={auction.is_active ? "default" : "secondary"}>
                  {auction.is_active ? "Activa" : "Inactiva"}
                </Badge>
                <span className="text-muted-foreground">
                  Creada: {formatVenezuelaDateTime(auction.created_at)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Main Table - Left Column (3/4 width) */}
          <div className="xl:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Detalles de Apuestas - {auction.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-center w-16">Nº</TableHead>
                      <TableHead className="min-w-[150px] sm:min-w-[200px]">
                        EJEMPLAR
                      </TableHead>
                      <TableHead
                        className="text-center border-l-2 border-gray-200"
                        colSpan={2}
                      >
                        1era PIZARRA
                      </TableHead>
                      <TableHead
                        className="text-center border-l-2 border-gray-200"
                        colSpan={2}
                      >
                        2da PIZARRA
                      </TableHead>
                    </TableRow>
                    <TableRow className="bg-gray-50 dark:bg-gray-800">
                      <TableHead></TableHead>
                      <TableHead></TableHead>
                      <TableHead className="text-center text-sm border-l-2 border-gray-200">
                        $
                      </TableHead>
                      <TableHead className="text-center text-sm min-w-[100px]">
                        COMPRADOR
                      </TableHead>
                      <TableHead className="text-center text-sm border-l-2 border-gray-200">
                        $
                      </TableHead>
                      <TableHead className="text-center text-sm min-w-[100px]">
                        COMPRADOR
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tableData.map((row) => (
                      <TableRow
                        key={row.number}
                        className="hover:bg-gray-50 dark:hover:bg-gray-800"
                      >
                        <TableCell className="text-center font-bold">
                          {row.number}
                        </TableCell>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">#{row.number}</Badge>
                            <span className="text-sm sm:text-base">
                              {row.name}
                            </span>
                          </div>
                        </TableCell>
                        {/* 1era Pizarra */}
                        <TableCell className="text-center font-mono border-l-2 border-gray-200 text-sm sm:text-base">
                          {row.bid?.amount_1
                            ? formatCurrency(row.bid.amount_1)
                            : "-"}
                        </TableCell>
                        <TableCell className="text-center text-sm sm:text-base">
                          {row.bid?.player_1_name || "-"}
                        </TableCell>
                        {/* 2da Pizarra */}
                        <TableCell className="text-center font-mono border-l-2 border-gray-200 text-sm sm:text-base">
                          {row.bid?.amount_2
                            ? formatCurrency(row.bid.amount_2)
                            : "-"}
                        </TableCell>
                        <TableCell className="text-center text-sm sm:text-base">
                          {row.bid?.player_2_name || "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          {/* Totals Section - Right Column (1/4 width) */}
          <div className="xl:col-span-1 space-y-4">
            {/* Total 1era Pizarra */}
            <Card className="bg-secondary-foreground text-primary-foreground">
              <CardHeader className="pb-3">
                <CardTitle className="text-primary-foreground text-center text-base sm:text-lg">
                  Total 1era Pizarra
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="text-center">
                  <div className="text-2xl sm:text-3xl font-bold text-primary-foreground">
                    {formatCurrency(total1eraPizarra)}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Total 2da Pizarra */}
            <Card className="bg-secondary-foreground text-primary-foreground">
              <CardHeader className="pb-3">
                <CardTitle className="text-primary-foreground text-center text-base sm:text-lg">
                  Total 2da Pizarra
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="text-center">
                  <div className="text-2xl sm:text-3xl font-bold text-primary-foreground">
                    {formatCurrency(total2daPizarra)}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pote Acumulado */}
            <Card className="bg-primary text-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-center text-lg sm:text-xl font-bold">
                  Pote Acumulado
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="text-center">
                  <div className="text-3xl sm:text-4xl font-bold">
                    {formatCurrency(poteAcumulado)}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Summary Stats */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-center text-sm">
                  Estadísticas
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Caballos con apuestas:</span>
                  <span className="font-bold">{bids.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Total apuestas:</span>
                  <span className="font-bold">
                    {bids.filter((b) => b.amount_1).length +
                      bids.filter((b) => b.amount_2).length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Actualizado:</span>
                  <span className="font-bold text-xs">
                    {formatVenezuelaDateTime(new Date().toISOString())}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export const getServerSideProps: GetServerSideProps = withAuth(
  async (context) => {
    const { id } = context.params!;

    return {
      props: {
        auctionId: id as string,
      },
    };
  }
);
