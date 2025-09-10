import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Switch } from "./ui/switch";
import { Auction, AuctionFormData } from "../types/database";
import { supabase } from "../lib/supabaseClient";

const auctionSchema = z.object({
  name: z.string().min(1, "El nombre de la subasta es requerido"),
  is_active: z.boolean(),
});

interface AuctionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  auction?: Auction | null;
  onSuccess: () => void;
}

export function AuctionFormDialog({
  open,
  onOpenChange,
  auction,
  onSuccess,
}: AuctionFormDialogProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<{
    name: string;
    is_active: boolean;
  }>({
    resolver: zodResolver(auctionSchema),
    defaultValues: {
      name: "",
      is_active: true,
    },
  });

  useEffect(() => {
    if (open) {
      if (auction) {
        form.reset({
          name: auction.name,
          is_active: auction.is_active,
        });
      } else {
        form.reset({
          name: "",
          is_active: true,
        });
      }
    }
  }, [open, auction, form]);

  const onSubmit = async (data: { name: string; is_active: boolean }) => {
    setLoading(true);
    try {
      if (auction) {
        const { error } = await supabase
          .from("auctions")
          .update(data)
          .eq("id", auction.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from("auctions").insert([data]);

        if (error) throw error;
      }

      onSuccess();
    } catch (error) {
      console.error("Error al guardar subasta:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {auction ? "Editar Subasta" : "Crear Nueva Subasta"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de la Subasta</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ingresa el nombre de la subasta"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-2">
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormLabel className="text-sm font-normal">
                    Subasta activa
                  </FormLabel>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                  : auction
                  ? "Actualizar Subasta"
                  : "Crear Subasta"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
