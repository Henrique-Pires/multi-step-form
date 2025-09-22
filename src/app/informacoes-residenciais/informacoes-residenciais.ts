import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Store } from '@ngrx/store';
import { selectInformacoesResidenciais } from '../store/form.selectors';
import { updateInformacoesResidenciais, goToNextStep, goToPreviousStep } from '../store/form.actions';
import { InformacoesResidenciais } from '../models/informacoes-residenciais.model';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { debounceTime, distinctUntilChanged, Subscription, take, switchMap, catchError, of } from 'rxjs';
import { CepService } from '../services/cep.service';

@Component({
  selector: 'app-informacoes-residenciais',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    NgxMaskDirective
  ],
  providers: [provideNgxMask()],
  templateUrl: './informacoes-residenciais.html',
  styleUrl: './informacoes-residenciais.scss',
})
export class InformacoesResidenciaisComponent implements OnInit, OnDestroy {
  informacoesResidenciaisForm!: FormGroup;
  formSubscription!: Subscription;
  stateSubscription!: Subscription;
  cepSubscription!: Subscription;
  cepLoading = false;

  constructor(
    private fb: FormBuilder,
    private store: Store,
    private cepService: CepService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.informacoesResidenciaisForm = this.fb.group({
      cep: [
        '',
        [
          Validators.required,
        ],
      ],
      endereco: [
        '',
        [
          Validators.required,
          Validators.minLength(5),
          Validators.maxLength(200),
        ],
      ],
      bairro: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(100),
        ],
      ],
      cidade: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(100),
        ],
      ],
      estado: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(2),
          this.ufValidator,
        ],
      ],
    });

    this.stateSubscription = this.store.select(selectInformacoesResidenciais).subscribe((dados) => {
      if (dados) {
        this.informacoesResidenciaisForm.patchValue(dados);
      } else {
        this.informacoesResidenciaisForm.reset();
      }
    });

    this.formSubscription = this.informacoesResidenciaisForm.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((value) => {
        if (this.informacoesResidenciaisForm.valid) {
          this.store.dispatch(updateInformacoesResidenciais({ informacoesResidenciais: value as InformacoesResidenciais }));
        }
      });

    const cepControl = this.informacoesResidenciaisForm.get('cep');
    if (cepControl) {
      this.cepSubscription = cepControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((cep: string) => {
          const cleanedCep = cep?.replace(/\D/g, '');

          if (!cleanedCep || cleanedCep.length === 0) {
            this.informacoesResidenciaisForm.patchValue({
              endereco: '',
              bairro: '',
              cidade: '',
              estado: '',
            });
            return of(null);
          }

          if (cleanedCep.length < 8) {
            return of(null);
          }

          if (cleanedCep.length === 8) {
            this.cepLoading = true;
            this.informacoesResidenciaisForm.patchValue({
              endereco: '',
              bairro: '',
              cidade: '',
              estado: '',
            });

            return this.cepService.buscarCep(cleanedCep).pipe(
              catchError((error) => {
                this.snackBar.open('CEP não encontrado ou inválido.', 'Fechar', { duration: 3000 });
                this.cepLoading = false;
                return of(null);
              })
            );
          }

          return of(null);
        })
      )
      .subscribe((data) => {
        this.cepLoading = false;
        if (data && !data.erro) {
          this.informacoesResidenciaisForm.patchValue({
            endereco: data.logradouro,
            bairro: data.bairro,
            cidade: data.localidade,
            estado: data.uf,
          });
        } else if (data && data.erro) {
          this.snackBar.open('CEP não encontrado.', 'Fechar', { duration: 3000 });
        }
      });
    }
  }

  ngOnDestroy(): void {
    if (this.formSubscription) {
      this.formSubscription.unsubscribe();
    }
    if (this.stateSubscription) {
      this.stateSubscription.unsubscribe();
    }
    if (this.cepSubscription) {
      this.cepSubscription.unsubscribe();
    }
  }

  ufValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const uf = control.value?.toUpperCase();
    const ufsValidas = [
      'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
    ];
    if (uf && !ufsValidas.includes(uf)) {
      return { 'ufInvalida': true };
    }
    return null;
  }

  nextStep(): void {
    if (this.informacoesResidenciaisForm.valid) {
      this.store.dispatch(updateInformacoesResidenciais({ informacoesResidenciais: this.informacoesResidenciaisForm.value as InformacoesResidenciais }));
      this.store.dispatch(goToNextStep());
    }
  }

  previousStep(): void {
    this.store.dispatch(goToPreviousStep());
  }

  getErrorMessage(controlName: string): string {
    const control = this.informacoesResidenciaisForm.get(controlName);
    if (control?.hasError('required')) {
      return 'Campo obrigatório';
    }
    if (control?.hasError('minlength')) {
      return `Mínimo de ${control.errors?.['minlength'].requiredLength} caracteres`;
    }
    if (control?.hasError('maxlength')) {
      return `Máximo de ${control.errors?.['maxlength'].requiredLength} caracteres`;
    }
    if (control?.hasError('pattern')) {

    }
    if (control?.hasError('ufInvalida')) {
      return 'UF inválida';
    }
    return '';
  }
}
