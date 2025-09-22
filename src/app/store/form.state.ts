import { FormularioCompleto } from '../models/formulario-completo.model';

export interface FormState {
  formulario: FormularioCompleto;
}

export const initialFormState: FormState = {
  formulario: {
    dadosPessoais: null,
    informacoesResidenciais: null,
    informacoesProfissionais: null,
    currentStep: 1,
  },
};

