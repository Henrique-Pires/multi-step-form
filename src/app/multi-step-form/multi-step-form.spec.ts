import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatStepperModule } from '@angular/material/stepper';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { provideHttpClient } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

import { MultiStepFormComponent } from './multi-step-form';
import { FormularioService } from '../services/formulario.service';

describe('MultiStepFormComponent', () => {
  let component: MultiStepFormComponent;
  let fixture: ComponentFixture<MultiStepFormComponent>;
  let mockStore: jasmine.SpyObj<Store>;
  let mockFormularioService: jasmine.SpyObj<FormularioService>;

  beforeEach(async () => {
    const storeSpy = jasmine.createSpyObj('Store', ['select', 'dispatch']);
    const formularioServiceSpy = jasmine.createSpyObj('FormularioService', ['initFormStatePersistence']);

    await TestBed.configureTestingModule({
      imports: [
        MultiStepFormComponent,
        ReactiveFormsModule,
        MatStepperModule,
        BrowserAnimationsModule
      ],
      providers: [
        { provide: Store, useValue: storeSpy },
        { provide: FormularioService, useValue: formularioServiceSpy },
        provideHttpClient()
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiStepFormComponent);
    component = fixture.componentInstance;
    mockStore = TestBed.inject(Store) as jasmine.SpyObj<Store>;
    mockFormularioService = TestBed.inject(FormularioService) as jasmine.SpyObj<FormularioService>;

    // Mock dos selectors
    mockStore.select.and.returnValue(of(1));

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize currentStep$ observable', () => {
    expect(component.currentStep$).toBeDefined();
  });

  it('should call initFormStatePersistence on init', () => {
    expect(mockFormularioService.initFormStatePersistence).toHaveBeenCalled();
  });

  it('should initialize step control forms', () => {
    expect(component.dadosPessoaisFormGroup).toBeDefined();
    expect(component.informacoesResidenciaisFormGroup).toBeDefined();
    expect(component.informacoesProfissionaisFormGroup).toBeDefined();
    expect(component.resumoFormGroup).toBeDefined();
  });

  it('should have onStepChange method', () => {
    expect(typeof component.onStepChange).toBe('function');
  });

  it('should handle step change event', () => {
    const mockEvent = {
      selectedIndex: 1
    };

    component.onStepChange(mockEvent);

    expect(mockStore.dispatch).toHaveBeenCalled();
  });

  it('should initialize all form groups as invalid except resumo', () => {
    expect(component.dadosPessoaisFormGroup.get('valid')?.value).toBeFalsy();
    expect(component.informacoesResidenciaisFormGroup.get('valid')?.value).toBeFalsy();
    expect(component.informacoesProfissionaisFormGroup.get('valid')?.value).toBeFalsy();
    expect(component.resumoFormGroup.get('valid')?.value).toBeTruthy();
  });

  it('should track current step from store', () => {
    component.currentStep$.subscribe(step => {
      expect(step).toBe(1);
    });
  });

  it('should handle programmatic updates flag', () => {
    expect(component['isUpdatingProgrammatically']).toBeDefined();
  });

  it('should validate dados pessoais correctly', () => {
    const validData = {
      nomeCompleto: 'João Silva Santos',
      dataNascimento: '21091990',
      cpf: '11144477735',
      telefone: '11987654321'
    };

    const result = component['isValidDadosPessoais'](validData);
    expect(result).toBeTruthy();

    const invalidData = {
      nomeCompleto: 'Jo',
      dataNascimento: '',
      cpf: '',
      telefone: ''
    };

    const invalidResult = component['isValidDadosPessoais'](invalidData);
    expect(invalidResult).toBeFalsy();
  });

  it('should validate informacoes residenciais correctly', () => {
    const validData = {
      cep: '01310100',
      endereco: 'Avenida Paulista, 123',
      bairro: 'Bela Vista',
      cidade: 'São Paulo',
      estado: 'SP'
    };

    const result = component['isValidInformacoesResidenciais'](validData);
    expect(result).toBeTruthy();
  });

  it('should validate informacoes profissionais correctly', () => {
    const validData = {
      profissao: 'Desenvolvedor',
      empresa: 'Google Inc',
      salario: 5000
    };

    const result = component['isValidInformacoesProfissionais'](validData);
    expect(result).toBeTruthy();
  });

  it('should handle null data validation', () => {
    expect(component['isValidDadosPessoais'](null)).toBeFalsy();
    expect(component['isValidInformacoesResidenciais'](null)).toBeFalsy();
    expect(component['isValidInformacoesProfissionais'](null)).toBeFalsy();
  });
});
