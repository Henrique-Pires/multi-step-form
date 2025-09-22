import { createReducer, on } from '@ngrx/store';
import { initialFormState } from './form.state';
import * as FormActions from './form.actions';

export const formReducer = createReducer(
  initialFormState,
  on(FormActions.updateDadosPessoais, (state, { dadosPessoais }) => ({
    ...state,
    formulario: { ...state.formulario, dadosPessoais },
  })),
  on(FormActions.updateInformacoesResidenciais, (state, { informacoesResidenciais }) => ({
    ...state,
    formulario: { ...state.formulario, informacoesResidenciais },
  })),
  on(FormActions.updateInformacoesProfissionais, (state, { informacoesProfissionais }) => ({
    ...state,
    formulario: { ...state.formulario, informacoesProfissionais },
  })),
  on(FormActions.goToNextStep, (state) => ({
    ...state,
    formulario: {
      ...state.formulario,
      currentStep: Math.min(state.formulario.currentStep + 1, 4)
    },
  })),
  on(FormActions.goToPreviousStep, (state) => ({
    ...state,
    formulario: {
      ...state.formulario,
      currentStep: Math.max(state.formulario.currentStep - 1, 1)
    },
  })),
  on(FormActions.goToStep, (state, { step }) => ({
    ...state,
    formulario: { ...state.formulario, currentStep: step },
  })),
  on(FormActions.resetForm, (state) => initialFormState)
);

