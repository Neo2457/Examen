export interface Cliente {
  id: number;
  nombreCompleto: string;
  email: string;
  telefono?: string | null;
  empresa: string;
  creadoEn: string;
  actualizadoEn: string;
}

export interface ClienteFormData {
  nombreCompleto: string;
  email: string;
  telefono: string;
  empresa: string;
}

export type ErroresFormulario = Partial<Record<keyof ClienteFormData, string>>;
