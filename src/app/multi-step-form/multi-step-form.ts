import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable, Subscription } from 'rxjs';
import { selectCurrentStep, selectDadosPessoais, selectInformacoesResidenciais, selectInformacoesProfissionais } from '../store/form.selectors';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { DadosPessoaisComponent } from '../dados-pessoais/dados-pessoais';
import { InformacoesResidenciaisComponent } from '../informacoes-residenciais/informacoes-residenciais';
import { InformacoesProfissionaisComponent } from '../informacoes-profissionais/informacoes-profissionais';
import { ResumoComponent } from '../resumo/resumo';
import { FormularioService } from '../services/formulario.service';
import { goToStep } from '../store/form.actions';
import { DadosPessoais } from '../models/dados-pessoais.model';
import { InformacoesResidenciais } from '../models/informacoes-residenciais.model';
import { InformacoesProfissionais } from '../models/informacoes-profissionais.model';

@Component({
  selector: 'app-multi-step-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatStepperModule,
    DadosPessoaisComponent,
    InformacoesResidenciaisComponent,
    InformacoesProfissionaisComponent,
    ResumoComponent
  ],
  templateUrl: './multi-step-form.html',
  styleUrl: './multi-step-form.scss',
})
export class MultiStepFormComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('stepper') stepper!: MatStepper;

  currentStep$!: Observable<number>;
  private stepSubscription!: Subscription;
  private dataSubscriptions: Subscription[] = [];
  private isUpdatingProgrammatically = false;

  dadosPessoaisFormGroup!: FormGroup;
  informacoesResidenciaisFormGroup!: FormGroup;
  informacoesProfissionaisFormGroup!: FormGroup;
  resumoFormGroup!: FormGroup;

  constructor(
    private store: Store,
    private formularioService: FormularioService,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.currentStep$ = this.store.select(selectCurrentStep);
    this.formularioService.initFormStatePersistence();

    this.initStepControlForms();

    this.observeFormDataChanges();
  }

  ngAfterViewInit(): void {
    this.stepSubscription = this.currentStep$.subscribe(step => {
      if (this.stepper && step > 0) {
        const stepIndex = step - 1;
        if (stepIndex !== this.stepper.selectedIndex && !this.isUpdatingProgrammatically) {
          this.isUpdatingProgrammatically = true;
          setTimeout(() => {
            this.stepper.selectedIndex = stepIndex;
            this.cdr.detectChanges();
            setTimeout(() => {
              this.isUpdatingProgrammatically = false;
            }, 50);
          }, 0);
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.stepSubscription) {
      this.stepSubscription.unsubscribe();
    }

    this.dataSubscriptions.forEach(sub => sub.unsubscribe());
  }

  onStepChange(event: any): void {
    if (!this.isUpdatingProgrammatically) {
      const newStep = event.selectedIndex + 1;
      this.store.dispatch(goToStep({ step: newStep }));
    }
  }

  private initStepControlForms(): void {
    this.dadosPessoaisFormGroup = this.fb.group({
      valid: [false, Validators.requiredTrue]
    });

    this.informacoesResidenciaisFormGroup = this.fb.group({
      valid: [false, Validators.requiredTrue]
    });

    this.informacoesProfissionaisFormGroup = this.fb.group({
      valid: [false, Validators.requiredTrue]
    });

    this.resumoFormGroup = this.fb.group({
      valid: [true]
    });
  }

  private observeFormDataChanges(): void {
    const dadosSub = this.store.select(selectDadosPessoais).subscribe((dados: DadosPessoais | null) => {
      const isValid = this.isValidDadosPessoais(dados);
      this.dadosPessoaisFormGroup.patchValue({ valid: isValid });
    });
    this.dataSubscriptions.push(dadosSub);

    const residenciaisSub = this.store.select(selectInformacoesResidenciais).subscribe((dados: InformacoesResidenciais | null) => {
      const isValid = this.isValidInformacoesResidenciais(dados);
      this.informacoesResidenciaisFormGroup.patchValue({ valid: isValid });
    });
    this.dataSubscriptions.push(residenciaisSub);

    const profissionaisSub = this.store.select(selectInformacoesProfissionais).subscribe((dados: InformacoesProfissionais | null) => {
      const isValid = this.isValidInformacoesProfissionais(dados);
      this.informacoesProfissionaisFormGroup.patchValue({ valid: isValid });
    });
    this.dataSubscriptions.push(profissionaisSub);
  }

  private isValidDadosPessoais(dados: DadosPessoais | null): boolean {
    if (!dados) return false;

    return !!(
      dados.nomeCompleto &&
      dados.dataNascimento &&
      dados.cpf &&
      dados.telefone &&
      dados.nomeCompleto.trim().length >= 3 &&
      dados.dataNascimento.length >= 8 &&
      dados.cpf.length >= 11 &&
      dados.telefone.length >= 10
    );
  }

  private isValidInformacoesResidenciais(dados: InformacoesResidenciais | null): boolean {
    if (!dados) return false;

    return !!(
      dados.cep &&
      dados.endereco &&
      dados.bairro &&
      dados.cidade &&
      dados.estado &&
      dados.cep.trim().length >= 8 &&
      dados.endereco.trim().length >= 5 &&
      dados.bairro.trim().length >= 2 &&
      dados.cidade.trim().length >= 2 &&
      dados.estado.trim().length === 2
    );
  }

  private isValidInformacoesProfissionais(dados: InformacoesProfissionais | null): boolean {
    if (!dados) return false;

    return !!(
      dados.profissao &&
      dados.empresa &&
      dados.salario &&
      dados.profissao.trim().length >= 2 &&
      dados.empresa.trim().length >= 2 &&
      dados.salario > 0
    );
  }
}

