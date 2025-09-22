import { createAction, props } from '@ngrx/store';
import { DadosPessoais } from '../models/dados-pessoais.model';
import { InformacoesResidenciais } from '../models/informacoes-residenciais.model';
import { InformacoesProfissionais } from '../models/informacoes-profissionais.model';

export const updateDadosPessoais = createAction(
  '[Formulario] Atualizar Dados Pessoais',
  props<{ dadosPessoais: DadosPessoais }>()
);

export const updateInformacoesResidenciais = createAction(
  '[Formulario] Atualizar Informações Residenciais',
  props<{ informacoesResidenciais: InformacoesResidenciais }>()
);

export const updateInformacoesProfissionais = createAction(
  '[Formulario] Atualizar Informações Profissionais',
  props<{ informacoesProfissionais: InformacoesProfissionais }>()
);

export const goToNextStep = createAction('[Formulario] Ir para Próxima Etapa');
export const goToPreviousStep = createAction('[Formulario] Voltar para Etapa Anterior');
export const goToStep = createAction('[Formulario] Ir para Etapa Específica', props<{ step: number }>());
export const resetForm = createAction('[Formulario] Resetar Formulário');


