import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatOptionModule } from '@angular/material/core';
import { Store } from '@ngrx/store';
import { selectInformacoesProfissionais } from '../store/form.selectors';
import { updateInformacoesProfissionais, goToNextStep, goToPreviousStep } from '../store/form.actions';
import { InformacoesProfissionais } from '../models/informacoes-profissionais.model';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { debounceTime, distinctUntilChanged, Subscription, take, Observable, startWith, map, switchMap } from 'rxjs';
import { ProfissoesService } from '../services/profissoes.service';

@Component({
  selector: 'app-informacoes-profissionais',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatAutocompleteModule,
    MatOptionModule,
    NgxMaskDirective
  ],
  providers: [provideNgxMask()],
  templateUrl: './informacoes-profissionais.html',
  styleUrl: './informacoes-profissionais.scss',
})
export class InformacoesProfissionaisComponent implements OnInit, OnDestroy {
  informacoesProfissionaisForm!: FormGroup;
  formSubscription!: Subscription;
  stateSubscription!: Subscription;
  profissoesFiltradas!: Observable<string[]>;
  sugestaoSalario: string = '';

  constructor(
    private fb: FormBuilder,
    private store: Store,
    private profissoesService: ProfissoesService
  ) {}

  ngOnInit(): void {
    this.informacoesProfissionaisForm = this.fb.group({
      profissao: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(100),
        ],
      ],
      empresa: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(100),
        ],
      ],
      salario: [
        null,
        [
          Validators.required,
          Validators.min(1000),
          Validators.max(1000000),
        ],
      ],
    });

    this.stateSubscription = this.store.select(selectInformacoesProfissionais).subscribe((dados) => {
      if (dados) {
        this.informacoesProfissionaisForm.patchValue(dados);
      } else {
        this.informacoesProfissionaisForm.reset();
        this.sugestaoSalario = '';
      }
    });

    this.formSubscription = this.informacoesProfissionaisForm.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((value) => {
        if (this.informacoesProfissionaisForm.valid) {
          this.store.dispatch(updateInformacoesProfissionais({ informacoesProfissionais: value as InformacoesProfissionais }));
        }
      });

    this.profissoesFiltradas = this.informacoesProfissionaisForm.get('profissao')!.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(value => this.profissoesService.getProfissoes(value || ''))
    );

    this.informacoesProfissionaisForm.get('profissao')?.valueChanges.subscribe(profissao => {
      this.atualizarSugestaoSalario(profissao);
    });
  }

  ngOnDestroy(): void {
    if (this.formSubscription) {
      this.formSubscription.unsubscribe();
    }
    if (this.stateSubscription) {
      this.stateSubscription.unsubscribe();
    }
  }

  atualizarSugestaoSalario(profissao: string): void {
    switch (profissao.toLowerCase()) {
      case 'engenheiro de software':
        this.sugestaoSalario = 'Sugestão: R$ 8.000 - R$ 15.000';
        break;
      case 'desenvolvedor frontend':
        this.sugestaoSalario = 'Sugestão: R$ 6.000 - R$ 12.000';
        break;
      case 'cientista de dados':
        this.sugestaoSalario = 'Sugestão: R$ 9.000 - R$ 18.000';
        break;
      default:
        this.sugestaoSalario = 'Sugestão: R$ 3.000 - R$ 7.000';
        break;
    }
  }

  nextStep(): void {
    if (this.informacoesProfissionaisForm.valid) {
      this.store.dispatch(updateInformacoesProfissionais({ informacoesProfissionais: this.informacoesProfissionaisForm.value as InformacoesProfissionais }));
      this.store.dispatch(goToNextStep());
    }
  }

  previousStep(): void {
    this.store.dispatch(goToPreviousStep());
  }

  getErrorMessage(controlName: string): string {
    const control = this.informacoesProfissionaisForm.get(controlName);
    if (control?.hasError('required')) {
      return 'Campo obrigatório';
    }
    if (control?.hasError('minlength')) {
      return `Mínimo de ${control.errors?.['minlength'].requiredLength} caracteres`;
    }
    if (control?.hasError('maxlength')) {
      return `Máximo de ${control.errors?.['maxlength'].requiredLength} caracteres`;
    }
    if (control?.hasError('min')) {
      return `Valor mínimo: R$ ${control.errors?.['min'].min.toFixed(2).replace('.', ',')}`;
    }
    if (control?.hasError('max')) {
      return `Valor máximo: R$ ${control.errors?.['max'].max.toFixed(2).replace('.', ',')}`;
    }
    return '';
  }
}
