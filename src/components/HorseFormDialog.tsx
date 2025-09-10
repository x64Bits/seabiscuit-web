import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabase } from "@/lib/supabaseClient";
import { Horse, HorseFormData } from "@/types/database";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Edit } from "lucide-react";

const HorseSchema = z.object({
  number: z
    .string()
    .min(1, "El número es requerido")
    .regex(/^\d+$/, "Solo se permiten números"),
  name: z.string().min(1, "El nombre es requerido"),
});

type HorseFormInputs = {
  number: string;
  name: string;
};

interface HorseFormDialogProps {
  horse?: Horse | null;
  onSuccess: () => void;
  trigger?: React.ReactNode;
}

export function HorseFormDialog({
  horse,
  onSuccess,
  trigger,
}: HorseFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!horse;

  const form = useForm<HorseFormInputs>({
    resolver: zodResolver(HorseSchema),
    defaultValues: {
      number: horse?.number ? horse.number.toString() : "",
      name: horse?.name || "",
    },
  });

  const onSubmit = async (values: HorseFormInputs) => {
    setError(null);
    setSubmitting(true);

    try {
      const numberValue = parseInt(values.number, 10);

      if (numberValue <= 0) {
        setError("El número debe ser mayor a 0");
        return;
      }

      if (isEditing) {
        // Update existing horse
        const { error: updateError } = await supabase
          .from("horses")
          .update({
            number: numberValue,
            name: values.name,
          })
          .eq("id", horse.id);

        if (updateError) {
          throw updateError;
        }
      } else {
        // Create new horse
        const { error: insertError } = await supabase.from("horses").insert({
          number: numberValue,
          name: values.name,
        });

        if (insertError) {
          throw insertError;
        }
      }

      setOpen(false);
      form.reset();
      onSuccess();
    } catch (err: any) {
      console.error("Error al guardar caballo:", err);
      if (err.code === "23505") {
        setError("Ya existe un caballo con este número");
      } else {
        setError(err.message || "Error al guardar el caballo");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const defaultTrigger = (
    <Button>
      {isEditing ? (
        <>
          <Edit className="h-4 w-4 mr-2" />
          Editar
        </>
      ) : (
        <>
          <Plus className="h-4 w-4 mr-2" />
          Agregar Caballo
        </>
      )}
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger || defaultTrigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Caballo" : "Agregar Nuevo Caballo"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Modifica los datos del caballo."
              : "Completa los datos para agregar un nuevo caballo."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Número</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Ej: 1"
                      {...field}
                      onKeyPress={(e) => {
                        // Only allow digits
                        if (!/[0-9]/.test(e.key)) {
                          e.preventDefault();
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Thunder" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {error && (
              <p className="text-destructive text-sm" role="alert">
                {error}
              </p>
            )}

            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting
                  ? isEditing
                    ? "Guardando..."
                    : "Agregando..."
                  : isEditing
                  ? "Guardar"
                  : "Agregar"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
