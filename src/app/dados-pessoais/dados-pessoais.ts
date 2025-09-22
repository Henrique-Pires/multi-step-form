import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { Store } from '@ngrx/store';
import { selectDadosPessoais } from '../store/form.selectors';
import { updateDadosPessoais, goToNextStep } from '../store/form.actions';
import { DadosPessoais } from '../models/dados-pessoais.model';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { debounceTime, distinctUntilChanged, Subscription, take } from 'rxjs';

@Component({
  selector: 'app-dados-pessoais',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    NgxMaskDirective
  ],
  providers: [provideNgxMask()],
  templateUrl: './dados-pessoais.html',
  styleUrl: './dados-pessoais.scss',
})
export class DadosPessoaisComponent implements OnInit, OnDestroy {
  dadosPessoaisForm!: FormGroup;
  formSubscription!: Subscription;
  stateSubscription!: Subscription;

  constructor(private fb: FormBuilder, private store: Store) {}

  ngOnInit(): void {
    this.dadosPessoaisForm = this.fb.group({
      nomeCompleto: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(100),
          Validators.pattern(/^[a-zA-ZÀ-ÿ\s]+$/),
          this.nomeSobrenomeValidator.bind(this)
        ],
      ],
      dataNascimento: [
        '',
        [
          Validators.required,
          this.dataNascimentoValidator.bind(this)
        ],
      ],
      cpf: [
        '',
        [
          Validators.required,
          this.cpfValidator.bind(this)
        ],
      ],
      telefone: [
        '',
        [
          Validators.required,
          this.telefoneValidator.bind(this)
        ],
      ],
    });

    this.stateSubscription = this.store.select(selectDadosPessoais).subscribe((dados) => {
      if (dados) {
        this.dadosPessoaisForm.patchValue(dados);
      } else {
        this.dadosPessoaisForm.reset();
      }
    });

    this.formSubscription = this.dadosPessoaisForm.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((value) => {
        if (this.dadosPessoaisForm.valid) {
          this.store.dispatch(updateDadosPessoais({ dadosPessoais: value as DadosPessoais }));
        }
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

  nomeSobrenomeValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const nomeCompleto = control.value;
    if (!nomeCompleto) {
      return null;
    }
    const partes = nomeCompleto.trim().split(/\s+/);
    return partes.length >= 2 ? null : { 'nomeSobrenomeInvalido': true };
  }

  dataNascimentoValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const dataStr = control.value;

    if (!dataStr) {
      return null;
    }

    if (dataStr.length < 8) {
      return null;
    }

    let dia, mes, ano;

    if (dataStr.includes('/')) {
      [dia, mes, ano] = dataStr.split('/').map(Number);
    } else {
      dia = parseInt(dataStr.substring(0, 2));
      mes = parseInt(dataStr.substring(2, 4));
      ano = parseInt(dataStr.substring(4, 8));
    }

    if (isNaN(dia) || isNaN(mes) || isNaN(ano) ||
        dia < 1 || dia > 31 ||
        mes < 1 || mes > 12 ||
        ano < 1800 || ano > new Date().getFullYear()) {
      return { 'dataInvalida': true };
    }

    const dataNascimento = new Date(ano, mes - 1, dia);
    if (dataNascimento.getDate() !== dia ||
        dataNascimento.getMonth() !== mes - 1 ||
        dataNascimento.getFullYear() !== ano) {
      return { 'dataInvalida': true };
    }

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const dataComparacao = new Date(ano, mes - 1, dia);
    dataComparacao.setHours(0, 0, 0, 0);

    if (dataComparacao > hoje) {
      return { 'dataFutura': true };
    }

    let idade = hoje.getFullYear() - dataComparacao.getFullYear();
    const mesAtual = hoje.getMonth();
    const diaAtual = hoje.getDate();

    if (mesAtual < dataComparacao.getMonth() ||
        (mesAtual === dataComparacao.getMonth() && diaAtual < dataComparacao.getDate())) {
      idade--;
    }

    if (idade < 16 || idade > 120) {
      return { 'idadeInvalida': true };
    }

    return null;
  }

  cpfValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const cpf = control.value?.replace(/\D/g, '');
    if (!cpf) {
      return null;
    }
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
      return { 'cpfInvalido': true };
    }

    let sum = 0;
    let remainder;

    for (let i = 1; i <= 9; i++) {
      sum = sum + parseInt(cpf.substring(i - 1, i)) * (11 - i);
    }
    remainder = (sum * 10) % 11;

    if ((remainder === 10) || (remainder === 11)) {
      remainder = 0;
    }
    if (remainder !== parseInt(cpf.substring(9, 10))) {
      return { 'cpfInvalido': true };
    }

    sum = 0;
    for (let i = 1; i <= 10; i++) {
      sum = sum + parseInt(cpf.substring(i - 1, i)) * (12 - i);
    }
    remainder = (sum * 10) % 11;

    if ((remainder === 10) || (remainder === 11)) {
      remainder = 0;
    }
    if (remainder !== parseInt(cpf.substring(10, 11))) {
      return { 'cpfInvalido': true };
    }

    return null;
  }

  telefoneValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const telefone = control.value?.replace(/\D/g, '');
    if (!telefone) {
      return null;
    }

    // Validação de comprimento
    if (telefone.length < 10 || telefone.length > 11) {
      return { 'telefoneComprimentoInvalido': true };
    }

    const ddd = parseInt(telefone.substring(0, 2));

    // Lista completa de DDDs válidos no Brasil (atualizada 2024)
    const dddsValidos = [
      11, 12, 13, 14, 15, 16, 17, 18, 19, // SP
      21, 22, 24, // RJ/ES
      27, 28, // ES
      31, 32, 33, 34, 35, 37, 38, // MG
      41, 42, 43, 44, 45, 46, // PR
      47, 48, 49, // SC
      51, 53, 54, 55, // RS
      61, // DF/GO
      62, 64, // GO/TO
      63, // TO
      65, 66, // MT
      67, // MS
      68, // AC
      69, // RO
      71, 73, 74, 75, 77, // BA
      79, // SE
      81, 87, // PE
      82, // AL
      83, // PB
      84, // RN
      85, 88, // CE
      86, 89, // PI
      91, 93, 94, // PA
      92, 97, // AM
      95, // RR
      96, // AP
      98, 99  // MA
    ];

    if (!dddsValidos.includes(ddd)) {
      return { 'dddInvalido': true };
    }

    // Validação de padrões suspeitos (números repetidos)
    if (/^(\d)\1+$/.test(telefone)) {
      return { 'telefoneSequenciaInvalida': true };
    }

    // Para telefones com 11 dígitos (celular), o terceiro dígito deve ser 9
    if (telefone.length === 11) {
      const terceiroDigito = parseInt(telefone.charAt(2));
      if (terceiroDigito !== 9) {
        return { 'celularInvalido': true };
      }

      // Validação adicional: quarto dígito não pode ser 0 ou 1
      const quartoDigito = parseInt(telefone.charAt(3));
      if (quartoDigito < 2) {
        return { 'numeroInvalido': true };
      }
    }

    // Para telefones fixos (10 dígitos), o terceiro dígito deve ser 2-5 ou 7-9
    if (telefone.length === 10) {
      const terceiroDigito = parseInt(telefone.charAt(2));
      if (![2, 3, 4, 5, 7, 8, 9].includes(terceiroDigito)) {
        return { 'telefoneFixoInvalido': true };
      }
    }

    return null;
  }

  nextStep(): void {
    if (this.dadosPessoaisForm.valid) {
      this.store.dispatch(updateDadosPessoais({ dadosPessoais: this.dadosPessoaisForm.value as DadosPessoais }));
      this.store.dispatch(goToNextStep());
    } else {
      Object.keys(this.dadosPessoaisForm.controls).forEach(key => {
        this.dadosPessoaisForm.get(key)?.markAsTouched();
      });
    }
  }

  getErrorMessage(controlName: string): string {
    const control = this.dadosPessoaisForm.get(controlName);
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
      if (controlName === 'nomeCompleto') {
        return 'Nome completo inválido (apenas letras e espaços)';
      }
    }
    if (control?.hasError('nomeSobrenomeInvalido')) {
      return 'Informe nome e sobrenome';
    }
    if (control?.hasError('dataInvalida')) {
      return 'Data inválida. Use o formato DD/MM/AAAA';
    }
    if (control?.hasError('dataFutura')) {
      return 'Data de nascimento não pode ser futura';
    }
    if (control?.hasError('idadeInvalida')) {
      return 'Idade mínima de 16 anos e máxima de 120 anos';
    }
    if (control?.hasError('cpfInvalido')) {
      return 'CPF inválido';
    }
    if (control?.hasError('telefoneComprimentoInvalido')) {
      return 'Telefone deve ter 10 (fixo) ou 11 (celular) dígitos';
    }
    if (control?.hasError('dddInvalido')) {
      return 'DDD inválido. Verifique o código da sua região';
    }
    if (control?.hasError('telefoneSequenciaInvalida')) {
      return 'Número de telefone inválido (sequência repetida)';
    }
    if (control?.hasError('celularInvalido')) {
      return 'Celular deve começar com 9 após o DDD';
    }
    if (control?.hasError('numeroInvalido')) {
      return 'Número de telefone inválido';
    }
    if (control?.hasError('telefoneFixoInvalido')) {
      return 'Número de telefone fixo inválido';
    }
    if (control?.hasError('telefoneInvalido')) {
      return 'Telefone inválido';
    }
    return '';
  }
}

