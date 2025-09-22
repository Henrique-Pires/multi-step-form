import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Store } from '@ngrx/store';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { of } from 'rxjs';

import { ResumoComponent } from './resumo';
import { FormularioService } from '../services/formulario.service';
import { PdfService } from '../services/pdf.service';

// Register Brazilian locale for tests
registerLocaleData(localePt);

describe('ResumoComponent', () => {
  let component: ResumoComponent;
  let fixture: ComponentFixture<ResumoComponent>;
  let mockStore: jasmine.SpyObj<Store>;
  let mockFormularioService: jasmine.SpyObj<FormularioService>;
  let mockPdfService: jasmine.SpyObj<PdfService>;

  const mockFormulario = {
    dadosPessoais: {
      nomeCompleto: 'João Silva',
      dataNascimento: '21/09/1990',
      cpf: '111.444.777-35',
      telefone: '(11) 98765-4321'
    },
    informacoesResidenciais: {
      cep: '01310-100',
      endereco: 'Avenida Paulista, 123',
      bairro: 'Bela Vista',
      cidade: 'São Paulo',
      estado: 'SP'
    },
    informacoesProfissionais: {
      profissao: 'Desenvolvedor',
      empresa: 'Google Inc',
      salario: 5000
    },
    currentStep: 4
  };

  beforeEach(async () => {
    const storeSpy = jasmine.createSpyObj('Store', ['select', 'dispatch']);
    const formularioServiceSpy = jasmine.createSpyObj('FormularioService', ['clearFormState']);
    const pdfServiceSpy = jasmine.createSpyObj('PdfService', {
      'exportarPdfVisual': Promise.resolve(),
      'exportarPdfEstruturado': Promise.resolve()
    });

    await TestBed.configureTestingModule({
      imports: [
        ResumoComponent,
        MatCardModule,
        MatButtonModule,
        BrowserAnimationsModule
      ],
      providers: [
        { provide: Store, useValue: storeSpy },
        { provide: FormularioService, useValue: formularioServiceSpy },
        { provide: PdfService, useValue: pdfServiceSpy },
        { provide: LOCALE_ID, useValue: 'pt-BR' }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResumoComponent);
    component = fixture.componentInstance;
    mockStore = TestBed.inject(Store) as jasmine.SpyObj<Store>;
    mockFormularioService = TestBed.inject(FormularioService) as jasmine.SpyObj<FormularioService>;
    mockPdfService = TestBed.inject(PdfService) as jasmine.SpyObj<PdfService>;

    mockStore.select.and.returnValue(of(mockFormulario));

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with formulario$ observable', () => {
    expect(component.formulario$).toBeDefined();
  });

  it('should have finalizarCadastro method', () => {
    expect(typeof component.finalizarCadastro).toBe('function');
  });

  it('should have reiniciarFormulario method', () => {
    expect(typeof component.reiniciarFormulario).toBe('function');
  });

  it('should have editarEtapa method', () => {
    expect(typeof component.editarEtapa).toBe('function');
  });

  it('should have exportarPdfVisual method', () => {
    expect(typeof component.exportarPdfVisual).toBe('function');
  });

  it('should have exportarPdfEstruturado method', () => {
    expect(typeof component.exportarPdfEstruturado).toBe('function');
  });

  it('should call finalizarCadastro and show success alert', () => {
    spyOn(window, 'alert');

    component.finalizarCadastro();

    expect(window.alert).toHaveBeenCalledWith('Cadastro finalizado com sucesso!');
  });

  it('should call reiniciarFormulario and clear form state', () => {
    component.reiniciarFormulario();

    expect(mockFormularioService.clearFormState).toHaveBeenCalled();
  });

  it('should call editarEtapa with step parameter', () => {
    const step = 2;

    component.editarEtapa(step);

    expect(mockStore.dispatch).toHaveBeenCalled();
  });

  it('should call PDF export methods', async () => {
    await component.exportarPdfVisual();
    expect(mockPdfService.exportarPdfVisual).toHaveBeenCalled();

    await component.exportarPdfEstruturado();
    expect(mockPdfService.exportarPdfEstruturado).toHaveBeenCalled();
  });

  it('should display form data when available', () => {
    component.formulario$.subscribe(formulario => {
      expect(formulario).toBeTruthy();
      expect(formulario?.dadosPessoais?.nomeCompleto).toBe('João Silva');
    });
  });
});
