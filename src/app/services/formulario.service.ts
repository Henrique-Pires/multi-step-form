import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { FormState } from '../store/form.state';
import { FormularioCompleto } from '../models/formulario-completo.model';
import { resetForm, goToStep, updateDadosPessoais, updateInformacoesResidenciais, updateInformacoesProfissionais } from '../store/form.actions';
import { selectFormularioCompleto } from '../store/form.selectors';
import { take } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class FormularioService {
  private readonly LOCAL_STORAGE_KEY = 'multiStepFormState';

  constructor(private store: Store<{ form: FormState }>) {
    this.loadFormState();
  }

  saveFormState(form: FormularioCompleto): void {
    localStorage.setItem(this.LOCAL_STORAGE_KEY, JSON.stringify(form));
  }

  loadFormState(): void {
    const savedState = localStorage.getItem(this.LOCAL_STORAGE_KEY);
    if (savedState) {
      const formulario: FormularioCompleto = JSON.parse(savedState);
      if (formulario.dadosPessoais) {
        this.store.dispatch(updateDadosPessoais({ dadosPessoais: formulario.dadosPessoais }));
      }
      if (formulario.informacoesResidenciais) {
        this.store.dispatch(updateInformacoesResidenciais({ informacoesResidenciais: formulario.informacoesResidenciais }));
      }
      if (formulario.informacoesProfissionais) {
        this.store.dispatch(updateInformacoesProfissionais({ informacoesProfissionais: formulario.informacoesProfissionais }));
      }
      this.store.dispatch(goToStep({ step: formulario.currentStep }));
    }
  }

  clearFormState(): void {
    localStorage.removeItem(this.LOCAL_STORAGE_KEY);
    this.store.dispatch(resetForm());
  }

  initFormStatePersistence(): void {
    this.store.select(selectFormularioCompleto).subscribe(form => {
      this.saveFormState(form);
    });
  }
}

