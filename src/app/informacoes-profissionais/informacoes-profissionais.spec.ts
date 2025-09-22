import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

import { InformacoesProfissionaisComponent } from './informacoes-profissionais';
import { ProfissoesService } from '../services/profissoes.service';

describe('InformacoesProfissionaisComponent', () => {
  let component: InformacoesProfissionaisComponent;
  let fixture: ComponentFixture<InformacoesProfissionaisComponent>;
  let mockStore: jasmine.SpyObj<Store>;
  let mockProfissoesService: jasmine.SpyObj<ProfissoesService>;

  beforeEach(async () => {
    const storeSpy = jasmine.createSpyObj('Store', ['select', 'dispatch']);
    const profissoesServiceSpy = jasmine.createSpyObj('ProfissoesService', ['getProfissoes']);

    await TestBed.configureTestingModule({
      imports: [
        InformacoesProfissionaisComponent,
        ReactiveFormsModule,
        MatInputModule,
        MatFormFieldModule,
        MatButtonModule,
        MatAutocompleteModule,
        BrowserAnimationsModule
      ],
      providers: [
        { provide: Store, useValue: storeSpy },
        { provide: ProfissoesService, useValue: profissoesServiceSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InformacoesProfissionaisComponent);
    component = fixture.componentInstance;
    mockStore = TestBed.inject(Store) as jasmine.SpyObj<Store>;
    mockProfissoesService = TestBed.inject(ProfissoesService) as jasmine.SpyObj<ProfissoesService>;

    mockStore.select.and.returnValue(of(null));
    mockProfissoesService.getProfissoes.and.returnValue(of(['Desenvolvedor', 'Designer', 'Analista']));

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with controls', () => {
    expect(component.informacoesProfissionaisForm).toBeDefined();
    expect(component.informacoesProfissionaisForm.get('profissao')).toBeTruthy();
    expect(component.informacoesProfissionaisForm.get('empresa')).toBeTruthy();
    expect(component.informacoesProfissionaisForm.get('salario')).toBeTruthy();
  });

  it('should validate required fields', () => {
    const form = component.informacoesProfissionaisForm;

    expect(form.valid).toBeFalsy();
    expect(form.get('profissao')?.hasError('required')).toBeTruthy();
    expect(form.get('empresa')?.hasError('required')).toBeTruthy();
    expect(form.get('salario')?.hasError('required')).toBeTruthy();
  });

  it('should have nextStep method', () => {
    expect(typeof component.nextStep).toBe('function');
  });

  it('should have previousStep method', () => {
    expect(typeof component.previousStep).toBe('function');
  });

  it('should have getErrorMessage method', () => {
    expect(typeof component.getErrorMessage).toBe('function');
  });

  it('should load profissoes on init', (done) => {
    // The service is called when the profissao field value changes
    // Trigger by setting a value on the profissao field
    component.informacoesProfissionaisForm.get('profissao')?.setValue('Dev');

    // Subscribe to the observable to trigger the service call
    component.profissoesFiltradas.subscribe(() => {
      expect(mockProfissoesService.getProfissoes).toHaveBeenCalled();
      done();
    });
  });

  it('should validate salario minimum value', () => {
    const salarioControl = component.informacoesProfissionaisForm.get('salario');

    salarioControl?.setValue(0);
    expect(salarioControl?.hasError('min')).toBeTruthy();

    salarioControl?.setValue(1000);
    expect(salarioControl?.hasError('min')).toBeFalsy();
  });

  it('should handle form data from store', () => {
    const mockData = {
      profissao: 'Desenvolvedor',
      empresa: 'Google Inc',
      salario: 5000
    };

    mockStore.select.and.returnValue(of(mockData));

    component.ngOnInit();

    expect(component.informacoesProfissionaisForm.get('profissao')?.value).toBe('Desenvolvedor');
  });

  it('should filter profissoes based on input', (done) => {
    const profissaoControl = component.informacoesProfissionaisForm.get('profissao');
    profissaoControl?.setValue('Dev');

    component.profissoesFiltradas.subscribe(profissoes => {
      expect(profissoes.length).toBeGreaterThan(0);
      done();
    });
  });

  it('should validate empresa minimum length', () => {
    const empresaControl = component.informacoesProfissionaisForm.get('empresa');

    empresaControl?.setValue('A');
    expect(empresaControl?.hasError('minlength')).toBeTruthy();

    empresaControl?.setValue('Google Inc');
    expect(empresaControl?.hasError('minlength')).toBeFalsy();
  });

  it('should update salary suggestion based on profession', () => {
    const profissaoControl = component.informacoesProfissionaisForm.get('profissao');

    profissaoControl?.setValue('Desenvolvedor');

    // The method should be called when profession changes
    expect(component.sugestaoSalario).toContain('R$');
  });
});
