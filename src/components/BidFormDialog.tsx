import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Bid, BidFormData, Auction, Horse } from "../types/database";
import { supabase } from "../lib/supabaseClient";

const bidSchema = z
  .object({
    auction_id: z.number().min(1, "Por favor selecciona una subasta"),
    horse_number: z.number().min(1, "Por favor selecciona un caballo"),
    player_1_name: z.string().optional(),
    amount_1: z.string().optional(),
    player_2_name: z.string().optional(),
    amount_2: z.string().optional(),
  })
  .refine(
    (data) => {
      // At least one player must have both name and amount
      const player1Valid = data.player_1_name && data.amount_1;
      const player2Valid = data.player_2_name && data.amount_2;
      return player1Valid || player2Valid;
    },
    {
      message: "Al menos un jugador debe tener nombre y monto de puja",
      path: ["player_1_name"], // This will show the error on player_1_name field
    }
  );

interface BidFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bid?: Bid | null;
  onSuccess: () => void;
  auctions: Auction[];
  horses: Horse[];
}

export function BidFormDialog({
  open,
  onOpenChange,
  bid,
  onSuccess,
  auctions,
  horses,
}: BidFormDialogProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<{
    auction_id: number;
    horse_number: number;
    player_1_name?: string;
    amount_1?: string;
    player_2_name?: string;
    amount_2?: string;
  }>({
    resolver: zodResolver(bidSchema),
    defaultValues: {
      auction_id: 0,
      horse_number: 0,
      player_1_name: "",
      amount_1: "",
      player_2_name: "",
      amount_2: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (bid) {
        form.reset({
          auction_id: bid.auction_id,
          horse_number: bid.horse_number,
          player_1_name: bid.player_1_name || "",
          amount_1: bid.amount_1?.toString() || "",
          player_2_name: bid.player_2_name || "",
          amount_2: bid.amount_2?.toString() || "",
        });
      } else {
        form.reset({
          auction_id: 0,
          horse_number: 0,
          player_1_name: "",
          amount_1: "",
          player_2_name: "",
          amount_2: "",
        });
      }
    }
  }, [open, bid, form]);

  const onSubmit = async (data: {
    auction_id: number;
    horse_number: number;
    player_1_name?: string;
    amount_1?: string;
    player_2_name?: string;
    amount_2?: string;
  }) => {
    setLoading(true);
    try {
      const bidData = {
        auction_id: data.auction_id,
        horse_number: data.horse_number,
        player_1_name: data.player_1_name || null,
        amount_1: data.amount_1 ? parseFloat(data.amount_1) : null,
        player_2_name: data.player_2_name || null,
        amount_2: data.amount_2 ? parseFloat(data.amount_2) : null,
      };

      if (bid) {
        const { error } = await supabase
          .from("bids")
          .update(bidData)
          .eq("id", bid.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from("bids").insert([bidData]);

        if (error) throw error;
      }

      onSuccess();
    } catch (error) {
      console.error("Error al guardar puja:", error);
    } finally {
      setLoading(false);
    }
  };

  const activeAuctions = auctions.filter((auction) => auction.is_active);
  const availableHorses = horses.sort((a, b) => a.number - b.number);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{bid ? "Editar Puja" : "Crear Nueva Puja"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="auction_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subasta</FormLabel>
                    <Select
                      value={field.value.toString()}
                      onValueChange={(value: string) =>
                        field.onChange(parseInt(value))
                      }
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar subasta" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {activeAuctions.map((auction) => (
                          <SelectItem
                            key={auction.id}
                            value={auction.id.toString()}
                          >
                            {auction.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="horse_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Caballo</FormLabel>
                    <Select
                      value={field.value.toString()}
                      onValueChange={(value: string) =>
                        field.onChange(parseInt(value))
                      }
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar caballo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableHorses.map((horse) => (
                          <SelectItem
                            key={horse.id}
                            value={horse.number.toString()}
                          >
                            #{horse.number} - {horse.name || "Unnamed"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-medium text-primary">1era Pizarra</h3>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="player_1_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre del Jugador</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Ingresa el nombre del jugador"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="amount_1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monto de Puja ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="0.00"
                          {...field}
                          onChange={(e) => {
                            const value = e.target.value;
                            // Allow only numbers and decimal point
                            if (value === "" || /^\d*\.?\d*$/.test(value)) {
                              field.onChange(value);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-medium text-primary">
                2da Pizarra (Opcional)
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="player_2_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre del Jugador</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Ingresa el nombre del jugador"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="amount_2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monto de Puja ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="0.00"
                          {...field}
                          onChange={(e) => {
                            const value = e.target.value;
                            // Allow only numbers and decimal point
                            if (value === "" || /^\d*\.?\d*$/.test(value)) {
                              field.onChange(value);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading
                  ? "Guardando..."
                  : bid
                  ? "Actualizar Puja"
                  : "Crear Puja"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
