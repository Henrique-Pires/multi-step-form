import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FormState } from './form.state';

export const selectFormState = createFeatureSelector<FormState>('form');

export const selectFormularioCompleto = createSelector(
  selectFormState,
  (state: FormState) => state.formulario
);

export const selectDadosPessoais = createSelector(
  selectFormularioCompleto,
  (formulario) => formulario.dadosPessoais
);

export const selectInformacoesResidenciais = createSelector(
  selectFormularioCompleto,
  (formulario) => formulario.informacoesResidenciais
);

export const selectInformacoesProfissionais = createSelector(
  selectFormularioCompleto,
  (formulario) => formulario.informacoesProfissionais
);

export const selectCurrentStep = createSelector(
  selectFormularioCompleto,
  (formulario) => formulario.currentStep
);


