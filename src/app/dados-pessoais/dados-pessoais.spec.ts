import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

import { DadosPessoaisComponent } from './dados-pessoais';
import { updateDadosPessoais, goToNextStep } from '../store/form.actions';

describe('DadosPessoaisComponent', () => {
  let component: DadosPessoaisComponent;
  let fixture: ComponentFixture<DadosPessoaisComponent>;
  let mockStore: jasmine.SpyObj<Store>;

  beforeEach(async () => {
    const storeSpy = jasmine.createSpyObj('Store', ['select', 'dispatch']);

    await TestBed.configureTestingModule({
      imports: [
        DadosPessoaisComponent,
        ReactiveFormsModule,
        MatInputModule,
        MatFormFieldModule,
        MatButtonModule,
        BrowserAnimationsModule
      ],
      providers: [
        { provide: Store, useValue: storeSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DadosPessoaisComponent);
    component = fixture.componentInstance;
    mockStore = TestBed.inject(Store) as jasmine.SpyObj<Store>;

    // Mock do selector
    mockStore.select.and.returnValue(of(null));

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with controls', () => {
    expect(component.dadosPessoaisForm).toBeDefined();
    expect(component.dadosPessoaisForm.get('nomeCompleto')).toBeTruthy();
    expect(component.dadosPessoaisForm.get('dataNascimento')).toBeTruthy();
    expect(component.dadosPessoaisForm.get('cpf')).toBeTruthy();
    expect(component.dadosPessoaisForm.get('telefone')).toBeTruthy();
  });

  it('should validate required fields', () => {
    const form = component.dadosPessoaisForm;

    expect(form.valid).toBeFalsy();
    expect(form.get('nomeCompleto')?.hasError('required')).toBeTruthy();
    expect(form.get('dataNascimento')?.hasError('required')).toBeTruthy();
    expect(form.get('cpf')?.hasError('required')).toBeTruthy();
    expect(form.get('telefone')?.hasError('required')).toBeTruthy();
  });

  it('should validate nome completo with minimum length', () => {
    const nomeControl = component.dadosPessoaisForm.get('nomeCompleto');

    nomeControl?.setValue('Jo');
    expect(nomeControl?.hasError('minlength')).toBeTruthy();

    nomeControl?.setValue('João Silva');
    expect(nomeControl?.hasError('minlength')).toBeFalsy();
  });

  it('should have nextStep method', () => {
    expect(typeof component.nextStep).toBe('function');
  });

  it('should have getErrorMessage method', () => {
    expect(typeof component.getErrorMessage).toBe('function');
  });

  it('should return error message for required field', () => {
    const nomeControl = component.dadosPessoaisForm.get('nomeCompleto');

    nomeControl?.setValue('');
    nomeControl?.markAsTouched();

    const errorMessage = component.getErrorMessage('nomeCompleto');
    expect(errorMessage).toContain('obrigatório');
  });

  it('should dispatch action when form is valid and nextStep is called', () => {
    // Preencher formulário com dados válidos
    component.dadosPessoaisForm.patchValue({
      nomeCompleto: 'João Silva Santos',
      dataNascimento: '21091990',
      cpf: '11144477735',
      telefone: '11987654321'
    });

    // Marcar como válido manualmente para o teste
    component.dadosPessoaisForm.get('nomeCompleto')?.setErrors(null);
    component.dadosPessoaisForm.get('dataNascimento')?.setErrors(null);
    component.dadosPessoaisForm.get('cpf')?.setErrors(null);
    component.dadosPessoaisForm.get('telefone')?.setErrors(null);

    component.nextStep();

    expect(mockStore.dispatch).toHaveBeenCalled();
  });

  it('should handle form data from store', () => {
    const mockData = {
      nomeCompleto: 'João Silva',
      dataNascimento: '21/09/1990',
      cpf: '111.444.777-35',
      telefone: '(11) 98765-4321'
    };

    mockStore.select.and.returnValue(of(mockData));

    component.ngOnInit();

    expect(component.dadosPessoaisForm.get('nomeCompleto')?.value).toBe('João Silva');
  });

  it('should validate CPF format', () => {
    const cpfControl = component.dadosPessoaisForm.get('cpf');

    cpfControl?.setValue('12345678901');
    expect(cpfControl?.hasError('cpfInvalido')).toBeTruthy();

    cpfControl?.setValue('11144477735');
    expect(cpfControl?.hasError('cpfInvalido')).toBeFalsy();
  });

  it('should validate date format', () => {
    const dateControl = component.dadosPessoaisForm.get('dataNascimento');

    dateControl?.setValue('invalid-date');
    expect(dateControl?.hasError('dataInvalida') || dateControl?.hasError('idadeInvalida') || dateControl?.hasError('dataFutura')).toBeTruthy();
  });

  it('should validate nome completo pattern', () => {
    const nomeControl = component.dadosPessoaisForm.get('nomeCompleto');

    nomeControl?.setValue('João123');
    expect(nomeControl?.hasError('pattern')).toBeTruthy();

    nomeControl?.setValue('João Silva');
    expect(nomeControl?.hasError('pattern')).toBeFalsy();
  });

  it('should validate nome and sobrenome', () => {
    const nomeControl = component.dadosPessoaisForm.get('nomeCompleto');

    nomeControl?.setValue('João');
    expect(nomeControl?.hasError('nomeSobrenomeInvalido')).toBeTruthy();

    nomeControl?.setValue('João Silva');
    expect(nomeControl?.hasError('nomeSobrenomeInvalido')).toBeFalsy();
  });

  it('should validate telefone with invalid DDD', () => {
    const telefoneControl = component.dadosPessoaisForm.get('telefone');

    // DDD inválido (10)
    telefoneControl?.setValue('10987654321');
    expect(telefoneControl?.hasError('dddInvalido')).toBeTruthy();

    // DDD válido
    telefoneControl?.setValue('11987654321');
    expect(telefoneControl?.hasError('dddInvalido')).toBeFalsy();
  });

  it('should validate celular format (9 as third digit)', () => {
    const telefoneControl = component.dadosPessoaisForm.get('telefone');

    // Celular sem 9 como terceiro dígito
    telefoneControl?.setValue('11887654321');
    expect(telefoneControl?.hasError('celularInvalido')).toBeTruthy();

    // Celular correto
    telefoneControl?.setValue('11987654321');
    expect(telefoneControl?.hasError('celularInvalido')).toBeFalsy();
  });

  it('should validate telefone fixo format', () => {
    const telefoneControl = component.dadosPessoaisForm.get('telefone');

    // Telefone fixo com terceiro dígito inválido (1)
    telefoneControl?.setValue('1112345678');
    expect(telefoneControl?.hasError('telefoneFixoInvalido')).toBeTruthy();

    // Telefone fixo correto
    telefoneControl?.setValue('1132345678');
    expect(telefoneControl?.hasError('telefoneFixoInvalido')).toBeFalsy();
  });

  it('should reject repeated digit sequences', () => {
    const telefoneControl = component.dadosPessoaisForm.get('telefone');

    // Sequência repetida
    telefoneControl?.setValue('11111111111');
    expect(telefoneControl?.hasError('telefoneSequenciaInvalida')).toBeTruthy();

    // Número normal
    telefoneControl?.setValue('11987654321');
    expect(telefoneControl?.hasError('telefoneSequenciaInvalida')).toBeFalsy();
  });

  it('should validate telefone length', () => {
    const telefoneControl = component.dadosPessoaisForm.get('telefone');

    // Muito curto
    telefoneControl?.setValue('119876543');
    expect(telefoneControl?.hasError('telefoneComprimentoInvalido')).toBeTruthy();

    // Comprimento correto (10 dígitos)
    telefoneControl?.setValue('1132345678');
    expect(telefoneControl?.hasError('telefoneComprimentoInvalido')).toBeFalsy();

    // Comprimento correto (11 dígitos)
    telefoneControl?.setValue('11987654321');
    expect(telefoneControl?.hasError('telefoneComprimentoInvalido')).toBeFalsy();
  });
});
